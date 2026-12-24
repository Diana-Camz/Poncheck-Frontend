import { TransactionResponse } from "@/features/transactions/types/transactions.types";

export type CashRegisterStore = {
    currentCashRegisterId: string | null;
    setCurrentCashRegisterId: (id: string | null) => void;
    currentCashRegister: CashRegisterResponse | null;
    setCurrentCashRegister: (cashRegisterResponseData: CashRegisterResponse | null) => void;
    clear: () => void;
};

export type CashRegisterOpenedByUserDTO = {
    id: string;
};
export type CashRegisterByDateRequestDTO = {
    date: string;
};

export type CashRegisterByDateRangeRequestDTO = {
    startDate: string;
    endDate: string;
};

export type OpenCashRegisterRequestDTO = {
    openingAmount: number;
    description?: string;
    businessId: number;
};

export type EditCashRegisterRequestDTO = {
    cashRegisterId: string;
    description?: string;
    openingAmount?: number;
    businessId?: string;
};

export type CloseCashRegisterRequestDTO = {
    cashRegisterId: string;
    closedAmount: number;
    description?: string;
};

export type ReopenCashRegisterRequestDTO = {
    cashRegisterId: string;
};

export type DeleteCashRegisterRequestDTO = {
    id: string
};

export type CashRegisterResponse = {
    id: string;
    openedBy: string;
    closedBy?: string;
    status: string;
    openingAmount: number;
    expectedAmount: number;
    closingAmount?: number;
    differenceAmount?: number;
    openedAt: string;
    closedAt?: string;
    description?: string;
    summary: CashRegisterSummary;
    transactions: TransactionResponse[]
};

export type CashRegisterSummary = {
    sales: CashRegisterSalesSummary;
    products: CashRegisterProductSummary[];
    adjustments: CashRegisterAdjustmentsSummary;
};

export type SummaryMetric = {
    quantity: number;
    amount: number;
};

export type CashRegisterSalesSummary = {
    total: SummaryMetric;
    unpaid: SummaryMetric;
    cash: SummaryMetric;
    transfer: SummaryMetric;
    card: SummaryMetric;
};

export type CashRegisterProductSummary = {
    type: string;
    label: string;
    quantity: number;
    amount: number;
};

export type CashRegisterAdjustmentsSummary = {
    discounts: SummaryMetric;
    expenses: SummaryMetric;
    incomes: SummaryMetric;
};