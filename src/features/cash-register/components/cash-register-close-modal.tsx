"use client";
import { AppButton } from "@/components/shared/app-button";
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Dialog, DialogHeader, DialogTrigger, DialogContent, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Dispatch } from "react";

type CloseCashRegisterModalProps = {
    onCloseCashRegister: () => void;
    setClosedAmount: Dispatch<React.SetStateAction<string>>;
    setNotes: Dispatch<React.SetStateAction<string>>;
}

export function CloseCashRegisterModal({ onCloseCashRegister, setClosedAmount, setNotes }: CloseCashRegisterModalProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <AppButton
                    size="lg"
                    className="min-w-36 shadow-sm cursor-pointer"
                    variant="primary"
                >
                    Cerrar Caja
                </AppButton>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-[1.2rem] font-foreground">¿Estas seguro que deseas cerrar la caja?</DialogTitle>
                </DialogHeader>
                <div>
                    <div className="flex items-center justify-start gap-3 pb-2">
                        <p className="text-lg font-semibold text-foreground">Cantidad de cierre</p>
                        <Input
                            type="number"
                            min={0}
                            onChange={(event) => setClosedAmount(event.target.value)}
                            className="h-9 w-30 border-brown/20 bg-background px-2 py-0 text-center text-muted-foreground font-medium focus-visible:border-brown focus-visible:ring-brown/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                    </div>
                    <Textarea
                        placeholder='Agrega detalles...'
                        onChange={(e) => setNotes(e.target.value)} />
                </div>
                <DialogFooter className="flex justify-end">
                    <DialogClose asChild>
                        <AppButton
                            className="text-[1.1rem]"
                            variant="outline"
                        >
                            Cancelar
                        </AppButton>
                    </DialogClose>
                    <DialogClose asChild>
                        <AppButton
                            type="button"
                            onClick={onCloseCashRegister}
                            className="text-[1.1rem] cursor-pointer"
                            variant="secondary"
                        >
                            Confirmar
                        </AppButton>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}