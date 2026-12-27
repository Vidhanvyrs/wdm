package wdm.ledger

import android.util.Base64
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

internal fun backup(owner: String, password: String, text: String, restore: Boolean): String {
    require(android.os.Build.VERSION.SDK_INT >= 26 && password.length >= 12)
    val prefix = "WDM1."
    require(!restore || text.startsWith(prefix))
    val bytes = if (restore) Base64.decode(text.substring(prefix.length), Base64.NO_WRAP)
                else ByteArray(28).also { SecureRandom().nextBytes(it) }
    require(bytes.size >= 28)
    val spec = PBEKeySpec(password.toCharArray(), bytes.copyOf(16), 600000, 256)
    val key = try { SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded }
              finally { spec.clearPassword() }
    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
    cipher.init(if (restore) Cipher.DECRYPT_MODE else Cipher.ENCRYPT_MODE,
        SecretKeySpec(key,"AES"), GCMParameterSpec(128,bytes,16,12))
    key.fill(0)
    cipher.updateAAD((prefix+owner).toByteArray())
    return if (restore) String(cipher.doFinal(bytes,28,bytes.size-28),Charsets.UTF_8)
           else prefix + Base64.encodeToString(bytes + cipher.doFinal(text.toByteArray()),Base64.NO_WRAP)
}
