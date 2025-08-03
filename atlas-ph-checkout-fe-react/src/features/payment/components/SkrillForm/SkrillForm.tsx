import { useState, type FormEvent } from "react";
import styles from "./SkrillForm.module.scss";

interface Props {
  onSubmit: (data: { email: string }) => void;
}

export default function SkrillForm({ onSubmit }: Props) {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ email });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <input
        className={styles.form_input}
        type="email"
        placeholder="Skrill Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button className={styles.form_button} type="submit">
        Pay with Skrill
      </button>
    </form>
  );
}
