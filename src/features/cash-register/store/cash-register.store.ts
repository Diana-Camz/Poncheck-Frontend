import { create } from "zustand";
import { CashRegisterStore } from "../types/cash-register.types";
import { persist } from "zustand/middleware";

export const useCashRegisterStore = create<CashRegisterStore>()(
    persist(
        (set) => ({
            currentCashRegisterId: null,
            currentCashRegister: null,
            setCurrentCashRegisterId: (id) => {
                set({
                    currentCashRegisterId: id
                })
            },
            setCurrentCashRegister: (cashRegister) => {
                set({
                    currentCashRegisterId: cashRegister?.id ?? null,
                    currentCashRegister: cashRegister,
                });
            },
            clear: () => {
                set({
                    currentCashRegisterId: null,
                    currentCashRegister: null,
                });
            },
        }),
        {
            name: 'cash-register-storage',
            partialize: state => ({
                currentCashRegisterId: state.currentCashRegisterId,
                currentCashRegister: state.currentCashRegister,
            })
        }
    )
)