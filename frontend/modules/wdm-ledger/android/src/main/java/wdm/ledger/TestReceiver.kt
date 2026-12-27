package wdm.ledger

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony.Sms.Intents
import java.io.File
import java.util.UUID
import org.json.JSONArray
import org.json.JSONObject

class TestReceiver : BroadcastReceiver() {
    companion object {
        private fun consent(c: Context) = File(c.noBackupFilesDir, "test-owner")
        @Synchronized fun configure(c: Context, id: String) {
            if (id.isNotEmpty()) UUID.fromString(id)
            consent(c).writeText(id)
        }
        @Synchronized fun owner(c: Context) = consent(c).let { if (it.exists()) it.readText() else "" }
        @Synchronized fun clearInbox(c: Context, id: String) {
            if (owner(c) == id) configure(c, "")
            val db = LedgerStore(File(c.noBackupFilesDir, "inbox").apply { mkdirs() })
            val row = db.access(id, null, null)
            if (row["value"] != null) db.access(id, row["revision"], "[]")
        }
        @Synchronized fun queue(c: Context, id: String, ack: String, item: JSONObject? = null): String {
            val db = LedgerStore(File(c.noBackupFilesDir, "inbox").apply { mkdirs() })
            val row = db.access(id, null, null)
            val list = JSONArray(row["value"] ?: "[]")
            if (item != null) {
                if (owner(c) != id || list.length() >= 32) return "[]"
                list.put(item)
            } else if (ack.isNotEmpty() && list.optJSONObject(0)?.getString("id") == ack) {
                list.remove(0)
            } else return list.toString()
            db.access(id, row["revision"], list.toString())
            return list.toString()
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intents.SMS_RECEIVED_ACTION) return
        val parts = Intents.getMessagesFromIntent(intent)
        if (parts.isEmpty() || parts.size > 16 || parts.any { it.originatingAddress != "5551234" }) return
        val body = parts.joinToString("") { it.messageBody ?: "" }
        if (!body.startsWith("SYNTHETIC TEST ONLY | SBI | ") || body.length > 2048) return
        val time = System.currentTimeMillis()
        val id = owner(context)
        if (id.isEmpty()) return
        val pending = goAsync()
        Thread {
            try {
                queue(context, id, "", JSONObject().put("body", body)
                    .put("time", time).put("id", UUID.randomUUID().toString()))
            } catch (_: Exception) {
                // Never include message content in diagnostics.
                android.util.Log.w("WdmLedger", "Test delivery unavailable")
            } finally { pending.finish() }
        }.start()
    }
}
