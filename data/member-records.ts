export type PaymentYear = `${number}`;

export type MemberRecord = {
  sourceIndex: number;
  sourceNo: number;
  firstName: string;
  lastName: string;
  neighborhood: string | null;
  archived?: boolean;
  isNew?: boolean;
  payments: Record<PaymentYear, number>;
  /** Years with an empty source cell, distinct from an explicitly recorded 0 CHF. */
  blankYears?: PaymentYear[];
};

export type PublicDirectoryMember = Pick<MemberRecord, "sourceNo" | "firstName" | "lastName" | "payments">;

// Historical reference metadata contains no nominal records.
export const membershipSnapshot = {
  updatedAt: "07.12.2026"
};
