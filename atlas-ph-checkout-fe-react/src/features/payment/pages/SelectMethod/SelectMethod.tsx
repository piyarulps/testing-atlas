import { useNavigate } from "react-router-dom";
import { useGetPaymentMethodsQuery } from "../../paymentApi";
import { useState } from "react";
import styles from "./selectMethod.module.scss";
import PaymentMethodCard from "../../components/PaymentMethodCard/PaymentMethodCard";

export default function SelectMethod() {
  const { data, isLoading } = useGetPaymentMethodsQuery();
  const [selected, setSelected] = useState<string | null>(null);
  const navigate = useNavigate();

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className={styles.selectMethod}>
      <h1>Select Payment Method</h1>
      <div className={styles.selectMethod_methodList}>
        {data?.map((method) => (
          <PaymentMethodCard
            key={method.id}
            method={method}
            selected={selected === method.id}
            onSelect={(id) => setSelected(id)}
          />
        ))}
      </div>
      <button
        className={styles.selectMethod_continueBtn}
        disabled={!selected}
        onClick={() => navigate("/details")}
      >
        Continue
      </button>
    </div>
  );
}
