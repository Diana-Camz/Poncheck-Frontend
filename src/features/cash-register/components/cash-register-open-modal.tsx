import { AppButton } from "@/components/shared/app-button";
import { AppInput } from "@/components/shared/app-input";
import { Dialog, DialogHeader, DialogTrigger, DialogContent, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatAmount } from "@/utils/format-amount";
import { Banknote } from "lucide-react";
import { useState } from "react";

type OpenCashRegisterModalProps = {
    onOpenCashRegister: (openingAmount: number, onSuccess: () => void) => void;
}

export function OpenCashRegisterModal({ onOpenCashRegister }: OpenCashRegisterModalProps) {
    const [cashAmounts, setCashAmounts] = useState<Record<number, number | null>>({});
    const [manualOpeningAmount, setManualOpeningAmount] = useState("");

    const cashBills = [1000, 500, 200, 100, 50, 20];
    const cashCoins = [10, 5, 2, 1, .5];
    const denominations = cashBills.concat(cashCoins);

    const cashTotal = denominations.reduce((total, denomination) => {
        return total + denomination * (cashAmounts[denomination] ?? 0);
    }, 0);
    const openingAmount = manualOpeningAmount === "" ? cashTotal : Number(manualOpeningAmount);

    const billsTotal = cashBills.reduce((total, denomination) => {
        return total + denomination * (cashAmounts[denomination] ?? 0);
    }, 0);

    const coinsTotal = cashCoins.reduce((total, denomination) => {
        return total + denomination * (cashAmounts[denomination] ?? 0);
    }, 0);

    function handleCashAmountChange(denomination: number, value: string) {
        setCashAmounts((prev) => ({
            ...prev,
            [denomination]: Number(value) || null,
        }));
    };

    function handleOpenClick() {
        onOpenCashRegister(openingAmount, () => {
            setCashAmounts({});
            setManualOpeningAmount("");
        });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <AppButton
                    size="lg"
                    className="min-w-36 shadow-sm cursor-pointer"
                    variant="primary"
                >
                    Abrir Caja
                </AppButton>
            </DialogTrigger>
            <DialogContent className="min-w-2xl">
                <DialogHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/80 px-4 py-3">
                    <DialogTitle className="flex items-center gap-2 text-lg font-semibold tracking-normal text-foreground">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-brown/10 text-brown ring-1 ring-brown/20">
                            <Banknote className="size-5" aria-hidden="true" />
                        </span>
                        CAJA
                    </DialogTitle>
                    <div className="flex items-end justify-end gap-2">
                        <p className="text-xl text-end font-semibold text-foreground">Total: </p>
                        <p className="text-xl font-semibold text-brown">{formatAmount(openingAmount)}</p>
                    </div>
                </DialogHeader>
                <div className="flex w-full gap-3 justify-between">
                    <div className="w-1/2">
                        <div className="h-fit rounded-lg border border-brown/15 bg-muted/25 p-3 mb-2">
                            <p className="mb-2 text-[1rem] font-medium text-muted-foreground">
                                Billetes
                            </p>
                            <div className="grid grid-flow-col grid-rows-3 gap-x-4 gap-y-2">
                                {cashBills.map((bill, index) => (
                                    <div key={index} className="flex items-center justify-end gap-3">
                                        <p className="text-lg font-semibold text-foreground">${bill}</p>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={cashAmounts[bill] ?? ""}
                                            onChange={(event) => handleCashAmountChange(bill, event.target.value)}
                                            className="h-9 w-10 border-brown/20 bg-background px-2 py-0 text-center text-muted-foreground font-medium focus-visible:border-brown focus-visible:ring-brown/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="h-fit rounded-lg border border-brown/15 bg-muted/25 p-3">
                            <p className="mb-2 text-[1rem] font-medium text-muted-foreground">
                                Monedas
                            </p>
                            <div className="grid grid-flow-col grid-rows-3 gap-x-4 gap-y-2">
                                {cashCoins.map((coin, index) => (
                                    <div key={index} className="flex items-center justify-end gap-3">
                                        <p className="text-lg font-semibold text-foreground">${coin}</p>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={cashAmounts[coin] ?? ""}
                                            onChange={(event) => handleCashAmountChange(coin, event.target.value)}
                                            className="h-9 w-11 border-brown/20 bg-background px-1 py-0 text-center text-muted-foreground font-medium focus-visible:border-brown focus-visible:ring-brown/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="w-1/2 flex flex-col gap-3 rounded-lg border border-brown/15 bg-muted/25 p-3">
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                            <div className="rounded-md border border-border/80 px-3 py-2 shadow-sm">
                                <p className="text-xs font-medium uppercase text-muted-foreground">Total en billetes:</p>
                                <p className="mt-1 text-lg font-semibold text-brown">{formatAmount(billsTotal)}</p>
                            </div>
                            <div className="rounded-md border border-border/80 px-3 py-2 shadow-sm">
                                <p className="text-xs font-medium uppercase text-muted-foreground">Total en Monedas:</p>
                                <p className="mt-1 text-lg font-semibold text-brown">{formatAmount(coinsTotal)}</p>
                            </div>
                        </div>
                        <AppInput
                            label="Cantidad de Apertura"
                            type="number"
                            min={0}
                            step="0.01"
                            placeholder="Cantidad"
                            value={manualOpeningAmount}
                            onChange={(event) => setManualOpeningAmount(event.target.value)}
                            containerClassName="rounded-md border border-border/80 px-3 pt-3 shadow-sm"
                            labelClassName="text-sm font-semibold text-foreground"
                            className="h-10 border-brown/20 bg-muted/30 px-3 font-medium focus-visible:border-brown focus-visible:ring-brown/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                    </div>
                </div>
                <DialogFooter className="flex justify-end border-t border-border/80 bg-muted/30 px-4 py-3">
                    <AppButton
                        size="lg"
                        className="min-w-36 shadow-sm cursor-pointer"
                        variant="secondary"
                        onClick={handleOpenClick}
                    >
                        {"Abrir Caja"}
                    </AppButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
