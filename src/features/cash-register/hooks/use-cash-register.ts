import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { closeCashRegister, getCashRegisterById, getCashRegisterByDate, openCashRegister, deleteCashRegister, editCashRegister, reopenCashRegister, getCashRegisterByDateRange, getCashRegistersOpenedByUser } from "../api/cash-register.api";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { BackendError } from "@/types/types";
import { useCashRegisterStore } from "../store/cash-register.store";
import { getMovementsByCashRegisterId } from "@/features/transactions/api/transactions.api";
import { CashRegisterByDateRequestDTO, CashRegisterByDateRangeRequestDTO, CloseCashRegisterRequestDTO, EditCashRegisterRequestDTO, ReopenCashRegisterRequestDTO, CashRegisterResponse } from "../types/cash-register.types";
import type { SaleResponse } from "@/features/sales/types/sales.types";
import { recalculateCashRegisterSummary } from "@/utils/recalculate-cash-register";

// export function useCashRegisterList() {
//   return useQuery({
//     queryKey: ["orders"],
//     queryFn: getCashRegisterList,
//     staleTime: 25 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//   })
// };

async function addCashRegisterSummary(
  cashRegister: CashRegisterResponse
) {
  const transactions = await getMovementsByCashRegisterId(
    String(cashRegister.id)
  );
  const salesById = new Map<string, SaleResponse>();

  for (const transaction of transactions) {
    if (transaction.typeCashMovement !== "SALE") continue;

    const sale = transaction.sale;

    if (!sale || !Array.isArray(sale.items)) {
      // throw new Error(
      //   "Un movimiento de venta no incluye los detalles de la venta"
      // );
      continue;
    }
    // Evita contar una venta más de una vez.
    salesById.set(sale.id, sale);
  }

  return {
    ...cashRegister,
    transactions,
    summary: recalculateCashRegisterSummary(
      Array.from(salesById.values()),
      transactions
    ),
  };
}

export function useCashRegisterById(id: string) {
  return useQuery({
    queryKey: ["cash-register", id],
    queryFn: async () => {
      const cashRegister = await getCashRegisterById(id);
      return addCashRegisterSummary(cashRegister);
    },
    enabled: Boolean(id),
    staleTime: 25 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })
};

export function useCashRegistersOpenedByUser(userId: string) {
  return useQuery({
    queryKey: ["cash-register", "opened", userId],
    queryFn: async () => {
      const cashRegister = await getCashRegistersOpenedByUser(userId);
      return Promise.all((cashRegister ?? []).map(addCashRegisterSummary));
    },
    enabled: Boolean(userId),
    staleTime: 25 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })
};

export function useCashRegisterByDate(date: CashRegisterByDateRequestDTO) {
  return useQuery({
    queryKey: ["cash-register", date.date],
    queryFn: async () => {
      const cashRegister = await getCashRegisterByDate(date);
      return Promise.all((cashRegister ?? []).map(addCashRegisterSummary));
    },
    enabled: Boolean(date.date),
    staleTime: 25 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })
};

export function useCashRegisterByDaterange(
  payload: CashRegisterByDateRangeRequestDTO
) {
  return useQuery({
    queryKey: ["cash-register", "by-date-range", payload.startDate, payload.endDate],
    queryFn: async () => {
      const registers = await getCashRegisterByDateRange(payload);
      return Promise.all(
        (registers ?? []).map(addCashRegisterSummary)
      );
    },
    enabled: Boolean(payload.startDate && payload.endDate),
    staleTime: 0,
    gcTime: 30 * 60 * 1000,
  });
}

export function useOpenCashRegister() {
  const queryClient = useQueryClient();
  const setCurrentCashRegister = useCashRegisterStore(state => state.setCurrentCashRegister)
  const errorMessages: Record<string, string> = {
    "OPEN_CASH_REGISTER_ERROR": "Error al abrir la caja",
    "CASH_REGISTER_ALREADY_OPEN": "Ya existe una caja abierta",
    "CASH_REGISTER_DATE_EXISTS": "No es posible crear mas de una caja en el mismo dia.",
    "INVALID_QUANTITY": "La caja debe tener cantidad de apertura",
  };

  return useMutation({
    mutationFn: openCashRegister,
    onSuccess: (data) => {
      setCurrentCashRegister(data);
      queryClient.invalidateQueries({ queryKey: ["cash-register"] });
      toast.success("Caja abierta correctamente", { position: "top-center" });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<BackendError>;

      const code = axiosError.response?.data?.code;

      const message =
        (code && errorMessages[code]) ? errorMessages[code] : "Error al abrir la caja";

      toast.error(message, { position: "top-center" });
    },
  })
};

export function useEditCashRegister() {
  const queryClient = useQueryClient();
  const errorMessages: Record<string, string> = {
    CASH_REGISTER_NOT_OPENED: "No existe una caja abierta",
    CASH_REGISTER_NOT_FOUND: "No se encontró la caja",
    INVALID_QUANTITY: "La caja debe tener una cantidad valida",
  };
  return useMutation({
    mutationFn: (data: EditCashRegisterRequestDTO) =>
      editCashRegister(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-register"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Caja actualizada correctamente", { position: "top-center" });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<BackendError>;

      const code = axiosError.response?.data?.code;

      const message =
        (code && errorMessages[code]) ? errorMessages[code ?? ""] : "Error al actualizar la caja";

      toast.error(message, { position: "top-center" });
    },
  })
};

export function useCloseCashRegister() {
  const queryClient = useQueryClient();
  const clear = useCashRegisterStore(state => state.clear);
  const errorMessages: Record<string, string> = {
    CASH_REGISTER_NOT_OPENED: "No existe una caja abierta",
    CASH_REGISTER_NOT_FOUND: "No se encontró la caja",
    INVALID_QUANTITY: "La caja debe tener cantidad de cierre",
    INVALID_METHOD: "No es posible editar cajas de dias pasados"
  };
  return useMutation({
    mutationFn: ({ cashRegisterId, closedAmount, description = "" }: CloseCashRegisterRequestDTO) =>
      closeCashRegister(cashRegisterId, closedAmount, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-register"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Caja cerrada correctamente", { position: "top-center" });
      clear();
    },
    onError: (error) => {
      const axiosError = error as AxiosError<BackendError>;

      const code = axiosError.response?.data?.code;

      const message =
        (code && errorMessages[code]) ? errorMessages[code ?? ""] : "Error al cerrar la caja";

      toast.error(message, { position: "top-center" });
    },
  })
};

export function useReopenCashRegister() {
  const queryClient = useQueryClient();
  const errorMessages: Record<string, string> = {
    CASH_REGISTER_NOT_FOUND: "No se encontró la caja",
    CASH_REGISTER_ALREADY_OPENED: "Ya existe una caja abierta",
    INVALID_METHOD: "No es posible reabrir cajas de dias pasados"
  };
  return useMutation({
    mutationFn: (cashRegisterId: ReopenCashRegisterRequestDTO) => reopenCashRegister(cashRegisterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-register"] });
      toast.success("Caja reabierta correctamente", { position: "top-center" });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<BackendError>;

      const code = axiosError.response?.data?.code;
      const message =
        code ? errorMessages[code ?? ""] : "Error al reabrir la caja";

      toast.error(message, { position: "top-center" });
    },
  })
};

export function useDeleteCashRegister() {
  const queryClient = useQueryClient();
  const errorMessages: Record<string, string> = {
    CASH_REGISTER_NOT_OPENED: "No existe una caja abierta"
  };
  return useMutation({
    mutationFn: deleteCashRegister,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-register"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Caja eliminada correctamente", { position: "top-center" });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<BackendError>;

      const code = axiosError.response?.data?.code;

      const message =
        code ? errorMessages[code ?? ""] : "Error al eliminar la caja";

      toast.error(message, { position: "top-center" });
    },
  })
};