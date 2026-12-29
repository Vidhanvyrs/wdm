package wdm.ledger

import java.security.MessageDigest
import java.util.Locale
import org.json.JSONObject

/** Only these extracted fields may cross the receiver boundary. */
internal object BankAlert {
    private val banks = mapOf(
        "SBIINB" to "SBI", "SBIPSG" to "SBI", "SBIUPI" to "SBI", "SBIBNK" to "SBI",
        "HDFCBK" to "HDFC Bank", "HDFCBN" to "HDFC Bank",
        "ICICIB" to "ICICI Bank", "ICICIT" to "ICICI Bank",
        "AXISBK" to "Axis Bank", "AXISIN" to "Axis Bank"
    )
    private val header = Regex("""(?:[A-Z]{2}-)?([A-Z]{6})(?:-[TS])?""")
    private fun pattern(s: String) = Regex(s, RegexOption.IGNORE_CASE)
    private val reject = pattern("""\b(?:o[ .-]?t[ .-]?p|one[ -]?time|pin|cvv|password|code|verification|authenticate|offer|reward[s]?|cashback|will|requested|request|due|pending|initiated|failed|failure|unsuccessful|declined|rejected|cancelled|canceled|reversal|reversed|refund\w*|not debited|mandate|scheduled|processing|limit increase)\b""")
    private val debit = pattern("""\b(?:spent|paid|debited|sent|purchased|used for|purchase of)\b""")
    private val money = pattern("""(?:\bINR\.?|\bRs\.?|₹)\s*([0-9][0-9,]*(?:\.[0-9]+)?)(?![\d,]|\.\d)""")
    private val account = pattern("""\b(a/?c|acct|account|card)\b(?:\s*(?:no\.?|number|ending(?: in)?|ending with))?[\s:.-]*[x*]+[ -]?(\d{4})\b""")
    private val date = pattern("""\b(\d{1,2})(?=[ /.-]|[a-z])[ /.-]?([a-z]{3}|\d{2})[ /.-]?(\d{4}|\d{2})\b(?:[ ,]+(?:at\s+)?(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(am|pm)\b)?)?""")
    private val merchant = pattern("""\b(?:at|to|towards|merchant[: ]+)\s*([a-z][a-z0-9 &.'@_/-]{1,64}?)(?=\s+(?:on|via|upi|ref\w*|txn|avl|bal|using|with|from|not|if|for|credited|at)\b|[,;]|\s*$)""")
    private val reference = pattern("""\b(?:upi(?:\s+txn)?|txn|ref(?:erence)?|rrn|utr)(?:\s*(?:no|id|ref(?:\s*no)?))?[\s.:#/-]*([a-z0-9-]{6,36})\b""")
    private val purchase = pattern("""\b(?:spent|purchase[d]?|pos|merchant|shopping)\b""")
    private val transfer = pattern("""\b(?:trf|bill payment|credit card payment|transfer|repay\w*|emi|loan|withdraw\w*|atm|imps|neft|rtgs|self|own)\b""")
    private val months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ")

    private fun timestamp(text: String): String {
        val parts = date.findAll(text).filter { it.groupValues[4].isNotEmpty() }.singleOrNull()?.groupValues ?: return ""
        val month = parts[2].toIntOrNull() ?: (months.indexOf(parts[2].lowercase(Locale.ROOT)) + 1)
        var hour = parts[4].toInt()
        if (parts[7].isNotEmpty()) {
            if (hour !in 1..12) return ""
            hour = hour % 12 + if (parts[7].equals("pm", true)) 12 else 0
        }
        val second = parts[6].ifEmpty { "00" }.toInt()
        if (second > 59) return ""
        return String.format(Locale.ROOT, "%s-%02d-%02d %02d:%s:%02d",
            if (parts[3].length == 2) "20"+parts[3] else parts[3],
            month, parts[1].toInt(), hour, parts[5], second)
    }

    fun extract(sender: String, body: String): JSONObject? {
        val code = header.matchEntire(sender.uppercase(Locale.ROOT))?.groupValues?.get(1) ?: return null
        val bank = banks[code] ?: return null
        if (body.length !in 1..2048) return null
        val text = body.replace(Regex("""\s+"""), " ").trim()
        if (reject.containsMatchIn(text) || !debit.containsMatchIn(text)) return null
        val payment = text.split(pattern("""\b(?:avl|avail(?:able)?|bal(?:ance)?|not you|if not|call|report)\b"""), limit = 2).first()
        if (!debit.containsMatchIn(payment)) return null
        val amount = money.findAll(payment).singleOrNull()?.groupValues?.get(1) ?: return null
        val acct = account.findAll(payment).singleOrNull()?.groupValues ?: return null
        val type = if (acct[1].equals("card", true)) "Card" else "Bank"
        val ref = reference.findAll(payment).map { it.groupValues[1] }.filter { it.count(Char::isDigit) >= 4 }.singleOrNull()
        val payee = merchant.findAll(payment).map { it.groupValues[1].trimEnd('.', ' ') }
            .filterNot { it.startsWith("Rs ", true) || it.startsWith("INR ", true) }
            .singleOrNull()?.replace(Regex("""\d{5,}"""), "…").orEmpty()
        val confirmed = ref != null && payee.isNotBlank() && purchase.containsMatchIn(payment) &&
            !transfer.containsMatchIn(payment)
        val identity = listOf(bank, type, acct[2], ref?.uppercase(Locale.ROOT) ?: payment).joinToString("|")
        val key = MessageDigest.getInstance("SHA-256").digest(identity.toByteArray()).joinToString("") { "%02x".format(it) }
        return JSONObject().put("bank", bank).put("type", type).put("suffix", acct[2])
            .put("amount", amount).put("recipient", payee).put("time", timestamp(payment))
            .put("purchase", confirmed).put("fingerprint", key)
    }
}
