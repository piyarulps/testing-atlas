import styles from "./PaymentMethodCard.module.scss";

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
}

interface Props {
  method: PaymentMethod;
  onSelect: (id: string) => void;
  selected: boolean;
}

export default function PaymentMethodCard({
  method,
  onSelect,
  selected,
}: Props) {
  return (
    <div
      className={`${styles.card} ${selected ? styles.selected : ""}`}
      onClick={() => onSelect(method.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onSelect(method.id);
      }}
    >
      <h3 className={styles.card_h3}>{method.name}</h3>
      <p className={styles.card_p}>{method.description}</p>
    </div>
  );
}
