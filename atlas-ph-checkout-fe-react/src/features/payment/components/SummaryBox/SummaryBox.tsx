import styles from "./SummaryBox.module.scss";

interface PaymentMethod {
  name: string;
}

interface Props {
  paymentMethod: PaymentMethod;
  details: Record<string, unknown>;
}

export default function SummaryBox({ paymentMethod, details }: Props) {
  return (
    <div className={styles.summary}>
      <h2>Payment Summary</h2>
      <p>
        <strong>Method:</strong> {paymentMethod.name}
      </p>
      <pre>{JSON.stringify(details, null, 2)}</pre>
    </div>
  );
}
