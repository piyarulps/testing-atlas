import { BrowserRouter, Routes, Route } from "react-router-dom";
import EnterDetails from "../features/payment/pages/EnterDetails/EnterDetails";
import ConfirmPayment from "../features/payment/pages/ConfirmPayment/ConfirmPayment";
import SelectMethod from "../features/payment/pages/SelectMethod/SelectMethod";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SelectMethod />} />
        <Route path="/details" element={<EnterDetails />} />
        <Route path="/confirm" element={<ConfirmPayment />} />
      </Routes>
    </BrowserRouter>
  );
}
