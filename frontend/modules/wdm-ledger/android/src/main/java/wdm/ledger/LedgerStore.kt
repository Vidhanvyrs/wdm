package wdm.ledger

import android.database.sqlite.SQLiteDatabase
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.io.File
import java.security.KeyStore
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

internal class LedgerStore(directory: File) {
    private val file = File(directory, "wdm.db")

    fun access(owner: String, expected: String?, value: String?): Map<String, String> {
        require(UUID.fromString(owner).toString() == owner)
        return SQLiteDatabase.openOrCreateDatabase(file, null).use { db ->
            db.beginTransaction()
            try {
                check(db.version in 0..1)
                if (db.version == 0) {
                    db.execSQL("CREATE TABLE ledger(owner TEXT PRIMARY KEY, rev TEXT NOT NULL, payload BLOB NOT NULL)")
                    db.version = 1
                }
                val current = db.rawQuery("SELECT rev FROM ledger WHERE owner=?", arrayOf(owner)).use {
                    if (it.moveToFirst()) it.getString(0) else ""
                }
                val result = when {
                    value != null -> {
                        check(current == expected)
                        val rev = UUID.randomUUID().toString()
                        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                        cipher.init(Cipher.ENCRYPT_MODE, key(owner, current.isEmpty()))
                        cipher.updateAAD("v1:$owner:$rev".toByteArray())
                        check(cipher.iv.size == 12)
                        val payload = cipher.iv + cipher.doFinal(value.toByteArray())
                        db.execSQL("INSERT OR REPLACE INTO ledger VALUES(?,?,?)", arrayOf(owner, rev, payload))
                        mapOf("revision" to rev)
                    }
                    current.isEmpty() -> mapOf("revision" to "")
                    else -> {
                        // Read in chunks to stay below Android CursorWindow limits.
                        val data = java.io.ByteArrayOutputStream()
                        do {
                            val part = db.rawQuery("SELECT substr(payload,?,524288) FROM ledger WHERE owner=?",
                                arrayOf((data.size()+1).toString(), owner)).use {
                                check(it.moveToFirst())
                                it.getBlob(0)
                            }
                            data.write(part)
                        } while (part.size == 524288)
                        val bytes = data.toByteArray()
                        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                        cipher.init(Cipher.DECRYPT_MODE, key(owner, false), GCMParameterSpec(128, bytes, 0, 12))
                        cipher.updateAAD("v1:$owner:$current".toByteArray())
                        mapOf("revision" to current, "value" to String(cipher.doFinal(bytes, 12, bytes.size-12), Charsets.UTF_8))
                    }
                }
                db.setTransactionSuccessful()
                result
            } finally {
                db.endTransaction()
            }
        }
    }

    private fun key(owner: String, create: Boolean): SecretKey {
        val alias = "wdm.ledger.$owner"
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (store.getKey(alias, null) as? SecretKey)?.let { return it }
        check(create)
        return KeyGenerator.getInstance("AES", "AndroidKeyStore").run {
            init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256).build())
            generateKey()
        }
    }
}
