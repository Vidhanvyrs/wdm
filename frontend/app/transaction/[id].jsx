import Screen from "../../src/transactions/TransactionScreen";
import { requireAuth } from "../../src/auth/AuthBoundary";
export default requireAuth(Screen);
