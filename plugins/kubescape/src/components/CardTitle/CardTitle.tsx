import { ReactNode } from 'react';
import styles from './CardTitle.module.css';

export function CardTitle({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className={styles.title}>
      {icon}
      {children}
    </span>
  );
}
