import { useNavigate } from "react-router-dom";
import SummaryBox from "../../components/SummaryBox/SummaryBox";
import styles from "./confirmPayment.module.scss";

export default function ConfirmPayment() {
  const navigate = useNavigate();

  const paymentMethod = { name: "Credit Card" };
  const paymentDetails = { cardNumber: "**** **** **** 4242", total: "$49.99" };

  return (
    <div className={styles.confirmPayment}>
      <h1 className={styles.confirmPayment_title}>Confirm Payment</h1>
      <div className={styles.confirmPayment_summary}>
        <SummaryBox paymentMethod={paymentMethod} details={paymentDetails} />
      </div>
      <div className={styles.confirmPayment_buttons}>
        <button
          className={styles.confirmPayment_buttonPrimary}
          onClick={() => alert("Payment submitted!")}
        >
          Pay Now
        </button>
        <button
          className={styles.confirmPayment_buttonSecondary}
          onClick={() => navigate("/")}
        >
          Go Back
        </button>
      </div>
    </div>
  );
}
