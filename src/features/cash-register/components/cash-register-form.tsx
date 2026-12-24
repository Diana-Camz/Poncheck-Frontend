"use client";
import { AppButton } from "@/components/shared/app-button";
import { Input } from '@/components/ui/input';
import { Dialog, DialogHeader, DialogTrigger, DialogContent, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { useState } from "react";
import { CashRegisterResponse } from "../types/cash-register.types";
import { Textarea } from "@/components/ui/textarea";

type EditValues = {
    openingAmount: string;
    description: string;
};

type EditCashRegisterModalProps = {
    cashRegister: CashRegisterResponse;
    onEditCashRegister: (values: EditValues) => void;
}

export function EditCashRegisterModal({cashRegister, onEditCashRegister}: EditCashRegisterModalProps) {
    const [openingAmount, setOpeningAmount] = useState<string>(String(cashRegister.openingAmount) ?? "");
    const [description, setDescription] = useState<string>(cashRegister.description ?? "");
    return (
        <div className='flex w-full justify-end'>
            <Dialog>
                <DialogTrigger asChild>
                    <AppButton
                        size="lg"
                        className="min-w-36 cursor-pointer px-6 font-semibold shadow-sm transition-shadow hover:shadow-md"
                        variant="secondary"
                    >
                        Editar Caja
                    </AppButton>
                </DialogTrigger>
                <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto rounded-2xl p-6 shadow-xl ring-1 ring-border sm:max-w-lg sm:p-8">
                    <DialogHeader className="border-b border-border pb-5 pr-6">
                        <DialogTitle className="font-foreground text-xl font-semibold leading-snug tracking-tight text-foreground">¿Estas seguro que deseas cerrar la caja?</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-5">
                        <div className="flex flex-col gap-2">
                            <p className="text-sm font-semibold text-foreground">Cantidad de apertura</p>
                            <Input
                                type="number"
                                value={openingAmount}
                                onChange={(event) => setOpeningAmount(event.target.value)}
                                className="h-12 w-full rounded-xl border-border bg-background px-4 py-2 text-left font-medium tabular-nums text-foreground shadow-sm transition-colors hover:border-secondary/50 focus-visible:border-secondary focus-visible:ring-secondary/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                        </div>
                        <div>
                            <p>Descripcion</p>
                            <Textarea
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                className="h-20 w-full rounded-xl border-border bg-background px-4 py-2 text-left font-medium text-foreground shadow-sm transition-colors hover:border-secondary/50 focus-visible:border-secondary focus-visible:ring-secondary/20"
                            />
                        </div>
                    </div>
                    <DialogFooter className="m-0 flex justify-end rounded-none border-t border-border bg-transparent p-0 pt-5">
                        <DialogClose asChild>
                            <AppButton
                                type="button"
                                onClick={() => onEditCashRegister({openingAmount, description})}
                                className="h-11 w-full cursor-pointer rounded-xl px-7 text-base font-semibold shadow-sm transition-shadow hover:shadow-md sm:w-auto"
                            >
                                Confirmar
                            </AppButton>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
