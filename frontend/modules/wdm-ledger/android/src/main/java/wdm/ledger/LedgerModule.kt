package wdm.ledger

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LedgerModule : Module() {
    private fun store() = LedgerStore(requireNotNull(appContext.reactContext).noBackupFilesDir)

    override fun definition() = ModuleDefinition {
        Name("WdmLedger")
        AsyncFunction("read") { owner: String -> store().access(owner, null, null) }
        AsyncFunction("write") { owner: String, revision: String, value: String ->
            store().access(owner, revision, value)
        }
    }

}
