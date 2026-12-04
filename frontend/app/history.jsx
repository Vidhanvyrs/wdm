import Screen from "../src/transactions/HistoryScreen";
import { requireAuth } from "../src/auth/AuthBoundary";
export default requireAuth(Screen);
