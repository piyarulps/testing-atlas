import { useState } from "react";
import styles from "./cardForm.module.scss";

interface Props {
  onSubmit: (data: { cardNumber: string; expiry: string; cvc: string }) => void;
}

export default function CardForm({ onSubmit }: Props) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber && expiry && cvc) {
      onSubmit({ cardNumber, expiry, cvc });
    } else {
      alert("Please fill out all fields.");
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className={styles.form}>
      <input
        className={styles.form_input}
        type="text"
        placeholder="Card Number"
        value={cardNumber}
        onChange={(e) => setCardNumber(e.target.value)}
        required
      />
      <input
        className={styles.form_input}
        type="text"
        placeholder="Expiry Date"
        value={expiry}
        onChange={(e) => setExpiry(e.target.value)}
        required
      />
      <input
        className={styles.form_input}
        type="text"
        placeholder="CVC"
        value={cvc}
        onChange={(e) => setCvc(e.target.value)}
        required
      />
      <button type="submit" className={styles.form_button}>
        Submit
      </button>
    </form>
  );
}
