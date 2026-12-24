import { CashRegisterResponse } from "@/features/cash-register/types/cash-register.types";
import { SaleResponse } from "@/features/sales/types/sales.types";

type Role = "OWNER" | "SELLER" | "ADMIN";

type UserResponse = {
    id: string,
    name: string,
    role: Role,
}

export type TransactionType = "DEPOSIT" | "EXPENSE" | "OPEN_CASH_REGISTER" | "EDIT_CASH_REGISTER" | "SALE" | "SALE_CANCELLED";

export type TransactionResponse = {
    id: string,
    cashRegister: CashRegisterResponse,
    typeCashMovement: TransactionType,
    amount: number,
    movementAt: string,
    user?: UserResponse,
    sale: SaleResponse,
    cancelledSale?: SaleResponse,
    notes?: string,
    //syncStatus: string; "pending_sync"
};

export type TransactionRequestDTO = {
    cashRegisterId: string,
    type: TransactionType,
    title: string,
    amount: number,
    user?: string,
    notes?: string,
};