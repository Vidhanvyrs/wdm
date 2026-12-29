package wdm.ledger

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LedgerModule : Module() {
    private var speech: Promise? = null
    private fun store() = LedgerStore(requireNotNull(appContext.reactContext).noBackupFilesDir)

    override fun definition() = ModuleDefinition {
        Name("WdmLedger")
        Constants("phoneTrial" to (appContext.reactContext?.packageName == "com.wdm.app.trial"))
        AsyncFunction("dictate") { promise: Promise ->
            check(speech == null)
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN")
                putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
            }
            speech = promise
            try {
                appContext.throwingActivity.startActivityForResult(intent, 8641)
            } catch (error: Exception) {
                speech = null
                throw error
            }
        }
        OnActivityResult { _, (code, result, data) ->
            if (code == 8641) {
                val pending = speech
                speech = null
                pending?.resolve(if (result == Activity.RESULT_OK)
                    data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull().orEmpty()
                    else null)
            }
        }
        AsyncFunction("backup") { owner: String, password: String, text: String, restore: Boolean ->
            backup(owner,password,text,restore)
        }
        AsyncFunction("enableTest") { owner: String ->
            TestReceiver.configure(requireNotNull(appContext.reactContext), owner)
        }
        AsyncFunction("clearInbox") { owner: String ->
            TestReceiver.clearInbox(requireNotNull(appContext.reactContext), owner)
        }
        AsyncFunction("testOwner") { ->
            TestReceiver.owner(requireNotNull(appContext.reactContext))
        }
        AsyncFunction("queue") { owner: String, ack: String ->
            TestReceiver.queue(requireNotNull(appContext.reactContext), owner, ack)
        }
        AsyncFunction("read") { owner: String -> store().access(owner, null, null) }
        AsyncFunction("write") { owner: String, revision: String, value: String ->
            store().access(owner, revision, value)
        }
    }

}
