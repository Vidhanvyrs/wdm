# Replace sample bank accounts with guided account setup

Phase: 1
Area: frontend
Priority: P1

## Outcome and acceptance checks

The development ledger starts with illustrative accounts. Add a real setup flow for bank nickname, bank name, account type, and last four digits. Let users choose a preferred account while keeping cash and combined views available.

- [ ] New real workspaces do not present sample banks as the user's verified accounts.
- [ ] Validate last-four input and handle collisions and unmatched evidence without assigning the preferred account silently.
- [ ] Persist preferred scope and account edits; archive without removing history.
- [ ] Keep account balance, income, and spending distinct; collect no bank credentials or full account numbers.

## Owner scope clarification

Owner clarification: users enter their own bank/account details. Allow bank names beyond ICICI/HDFC/Axis/SBI; the four-bank list applies to initial statement parsing and must not become an account-creation restriction. No bank connection or bank credentials are part of setup.

## Dependencies

- `protected-ledger`
