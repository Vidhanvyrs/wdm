package wdm.ledger

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LedgerModule : Module() {
    private fun store() = LedgerStore(requireNotNull(appContext.reactContext).noBackupFilesDir)

    override fun definition() = ModuleDefinition {
        Name("WdmLedger")
        AsyncFunction("backup") { owner: String, password: String, text: String, restore: Boolean ->
            backup(owner,password,text,restore)
        }
        AsyncFunction("enableTest") { owner: String ->
            TestReceiver.configure(requireNotNull(appContext.reactContext), owner)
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
