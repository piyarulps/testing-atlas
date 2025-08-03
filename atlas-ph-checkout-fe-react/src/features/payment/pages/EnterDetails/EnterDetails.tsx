import { useNavigate } from "react-router-dom";
import styles from "./enterDetails.module.scss";
import CardForm from "../../components/CardForm/CardForm";
import SkrillForm from "../../components/SkrillForm/SkrillForm";
import { useState } from "react";

export default function EnterDetails() {
  const navigate = useNavigate();
  const [selectedMethod, setSelectedMethod] = useState<"card" | "skrill">(
    "card"
  );

  const handleSubmit = (data: {
    cardNumber: string;
    expiry: string;
    cvc: string;
  }) => {
    // Store data globally later
    console.log(data);
    navigate("/confirm");
  };

  return (
    <div className={styles.enterDetails}>
      <h1 className={styles.enterDetails_title}>Enter Payment Details</h1>

      {selectedMethod === "card" && <CardForm onSubmit={handleSubmit} />}

      {selectedMethod === "skrill" && (
        <SkrillForm
          onSubmit={(data) => {
            console.log(data);
            navigate("/confirm");
          }}
        />
      )}
    </div>
  );
}
