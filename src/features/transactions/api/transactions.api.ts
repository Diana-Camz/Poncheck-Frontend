import { axiosClient } from "@/lib/api/axios-client";
import type { TransactionResponse } from "../types/transactions.types";

export async function getMovementsByCashRegisterId( id: string ): Promise<TransactionResponse[]> {
  const { data } = await axiosClient.get<TransactionResponse[]>(`/register/movements/cash-register/${id}`);

  return data;
}