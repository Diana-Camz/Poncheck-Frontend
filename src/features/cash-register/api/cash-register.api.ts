import { axiosClient } from "@/lib/api/axios-client";
import { CashRegisterResponse, CashRegisterByDateRequestDTO, OpenCashRegisterRequestDTO, CashRegisterByDateRangeRequestDTO, DeleteCashRegisterRequestDTO, ReopenCashRegisterRequestDTO, EditCashRegisterRequestDTO } from "../types/cash-register.types";
import { addDays, format, parseISO } from "date-fns";

export async function getCashRegisterById(cashRegisterId: string): Promise<CashRegisterResponse> {
    const { data } = await axiosClient.get<CashRegisterResponse>(`/registers/${cashRegisterId}`);
    return data;
};

export async function getCashRegistersOpenedByUser(userId: string): Promise<CashRegisterResponse[]> {
    const { data } = await axiosClient.get<CashRegisterResponse[]>(`/registers/opened/user/${userId}`);
    return data;
};

export async function getCashRegisterByDate(payload: CashRegisterByDateRequestDTO): Promise<CashRegisterResponse[] | null> {
    const { data } = await axiosClient.get<CashRegisterResponse[]>("/registers/date-range", { params: { date: payload.date } });
    return data;
};

export async function getCashRegisterByDateRange(payload: CashRegisterByDateRangeRequestDTO): Promise<CashRegisterResponse[]> {
    const endExclusive = format(addDays(parseISO(payload.endDate), 1), "yyyy-MM-dd")
    const { data } = await axiosClient.get<CashRegisterResponse[]>("/registers/date-range", { params: { start: `${payload.startDate}T00:00:00`, end: `${endExclusive}T00:00:00` } });
    return data;
};

export async function openCashRegister(cashRegisterData: OpenCashRegisterRequestDTO): Promise<CashRegisterResponse> {
    const { data } = await axiosClient.post<CashRegisterResponse>("/registers", cashRegisterData);
    return data;
};

export async function editCashRegister(payload: EditCashRegisterRequestDTO): Promise<CashRegisterResponse> {
    const { data } = await axiosClient.patch<CashRegisterResponse>(`/registers/${payload.cashRegisterId}`, {description: payload.description, openingAmount: payload.openingAmount, businessId: payload.businessId});
    return data;
};

export async function closeCashRegister(cashRegisterId: string, closingAmount: number, notes: string): Promise<CashRegisterResponse> {
    const { data } = await axiosClient.post<CashRegisterResponse>(`/registers/${cashRegisterId}`, { realAmount: closingAmount, notes });
    return data;
};

export async function reopenCashRegister({ cashRegisterId }: ReopenCashRegisterRequestDTO): Promise<CashRegisterResponse> {
    const { data } = await axiosClient.patch<CashRegisterResponse>(`/registers/reopen/${cashRegisterId}`);
    return data;
};

export async function deleteCashRegister(payload: DeleteCashRegisterRequestDTO): Promise<CashRegisterResponse> {
    const { data } = await axiosClient.delete<CashRegisterResponse>(`/registers/delete/${payload.id}`);
    return data;
};