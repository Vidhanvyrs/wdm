package wdm.ledger

import android.database.sqlite.SQLiteDatabase
import android.test.AndroidTestCase
import java.io.File
import java.util.UUID

@Suppress("DEPRECATION")
class LedgerStoreTest : AndroidTestCase() {
    // Run twice in separate instrumentation processes to verify key persistence.
    fun testRestart() {
        val prefs = context.getSharedPreferences("restart", 0)
        val owner = prefs.getString("owner", null)
        val store = LedgerStore(context.noBackupFilesDir)
        if (owner != null) {
            check(store.access(owner, null, null)["value"] == "corrected")
        }
        val next = UUID.randomUUID().toString()
        store.access(next, "", "corrected")
        check(prefs.edit().putString("owner", next).commit())
    }

    fun testInboxReset() {
        val a = UUID.randomUUID().toString()
        val b = UUID.randomUUID().toString()
        val item = org.json.JSONObject().put("id", "test")
        for (id in listOf(a,b)) {
            TestReceiver.configure(context, id)
            TestReceiver.queue(context, id, "", item)
        }
        TestReceiver.clearInbox(context, a)
        check(TestReceiver.queue(context, a, "") == "[]")
        check(TestReceiver.owner(context) == b)
        check(TestReceiver.queue(context, b, "") != "[]")
        TestReceiver.clearInbox(context, b)
        check(TestReceiver.owner(context) == "")
        check(TestReceiver.queue(context, b, "", item) == "[]")
    }

    fun testBackup() {
        val pass = UUID.randomUUID().toString()
        val data = backup("a",pass,"test",false)
        check(backup("a",pass,data,true)=="test")
        check(runCatching { backup("b",pass,data,true) }.isFailure)
        check(runCatching { backup("a",pass+"!",data,true) }.isFailure)
        check(runCatching { backup("a",pass,data.dropLast(5),true) }.isFailure)
    }

    fun testStorage() {
        val dir = context.noBackupFilesDir
        val a = UUID.randomUUID().toString()
        val b = UUID.randomUUID().toString()
        val store = LedgerStore(dir)
        val original = "synthetic".repeat(70000)
        val rev = store.access(a, "", original).getValue("revision")
        check(LedgerStore(dir).access(a, null, null)["value"] == original)
        check(store.access(b, null, null)["value"] == null)
        store.access(b, "", "other")
        check(runCatching { store.access(a, "", "stale") }.isFailure)
        val file = File(dir, "wdm.db")
        SQLiteDatabase.openOrCreateDatabase(file, null).use { db ->
            db.execSQL("CREATE TRIGGER interrupt BEFORE INSERT ON ledger BEGIN SELECT RAISE(ABORT,'test'); END")
            try {
                check(runCatching { store.access(a, rev, "edit") }.isFailure)
            } finally {
                db.execSQL("DROP TRIGGER interrupt")
            }
            check(store.access(a, null, null)["value"] == original)
            store.access(a, rev, "edit")
            check(store.access(a, null, null)["value"] == "edit")
            db.execSQL("UPDATE ledger SET payload=zeroblob(length(payload)) WHERE owner=?", arrayOf(a))
            check(runCatching { store.access(a, null, null) }.isFailure)
            check(store.access(b, null, null)["value"] == "other")
        }
    }
}
