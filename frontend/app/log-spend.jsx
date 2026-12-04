import Screen from "../src/preview/LogSpendScreen";
import { requireAuth } from "../src/auth/AuthBoundary";
export default requireAuth(Screen);
