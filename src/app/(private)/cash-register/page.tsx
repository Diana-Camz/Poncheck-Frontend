"use client";
import { Calendar } from '@/components/ui/calendar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatAmount } from '@/utils/format-amount';
import { CalendarIcon, CircleDollarSign, ClipboardList, PackageCheck, ReceiptText } from 'lucide-react';
import { useState } from 'react'
import { toast } from 'sonner';
import { formatDateKey, formatCalendarDate } from '@/utils/format-date';
import { useCloseCashRegister, useEditCashRegister, useOpenCashRegister, useCashRegistersOpenedByUser } from '@/features/cash-register/hooks/use-cash-register';
import { OpenCashRegisterRequestDTO, CloseCashRegisterRequestDTO, EditCashRegisterRequestDTO } from '@/features/cash-register/types/cash-register.types';
import { CloseCashRegisterModal } from '@/features/cash-register/components/cash-register-close-modal';
import { EditCashRegisterModal } from '@/features/cash-register/components/cash-register-form';
import { OpenCashRegisterModal } from '@/features/cash-register/components/cash-register-open-modal';
import { useCurrentUser } from '@/features/users/hooks/useUsers';
import { LoadingState } from '@/components/shared/loading-state';
import { EmptyState } from '@/components/shared/empty-state';

type EditValues = {
    openingAmount: string;
    description: string;
};

export default function CashRegisterPage() {
    const todayDate = new Date();
    const todayDateKey = formatDateKey(todayDate);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(todayDate);
    const selectedDateKey = formatDateKey(selectedDate ?? todayDate);
    const isTodaySelected = selectedDateKey === todayDateKey;
    const [closedAmount, setClosedAmount] = useState<string>("");
    const [notes, setNotes] = useState<string>("");
    const { data: user, isPending: isUserPending, isError: isUserError } = useCurrentUser();
    const { data: cashRegisters, isSuccess: hasLoadedCashRegisters, isFetching, isError: isCashRegistersError } = useCashRegistersOpenedByUser(user?.id ?? "");
    const cashRegister = cashRegisters?.find(cr => cr.status === "OPEN") ?? null;

    const activeCashRegister = cashRegister;
    const canOpenCashRegister = Boolean(user?.id) && hasLoadedCashRegisters && !isFetching && !activeCashRegister;;
    const closeCashRegister = useCloseCashRegister();
    const editCashRegister = useEditCashRegister();
    const openCashRegister = useOpenCashRegister();

    const dateCurrentCashRegister = cashRegister?.openedAt;
    const expectedAmount = cashRegister?.expectedAmount;
    const expectedCashAmount = (cashRegister?.openingAmount ?? 0) + (cashRegister?.summary?.sales.cash.amount ?? 0) + (cashRegister?.summary?.adjustments.incomes.amount ?? 0) - (cashRegister?.summary?.adjustments.expenses.amount ?? 0);
    const selectedOpeningAmount = cashRegister?.openingAmount;
    const cashRegisterStatus = cashRegister?.status;
    const dateKey = cashRegisterStatus
        ? dateCurrentCashRegister
        : selectedDateKey;
    const formattedDate = formatCalendarDate(dateKey ?? selectedDateKey);

    function handleEditCashRegister({ openingAmount, description }: EditValues) {
        if (!activeCashRegister) return;

        const amount = Number(openingAmount);
        if (amount <= 0) {
            toast.error("La Caja debe tener una cantidad", { position: "top-center" });
            return;
        }

        const updateCashRegisterPayload: EditCashRegisterRequestDTO = {
            cashRegisterId: activeCashRegister.id,
            description: description,
            openingAmount: openingAmount ? Number(openingAmount) : 0,
        };

        editCashRegister.mutate(updateCashRegisterPayload);
    };

    function handleCloseCashRegister() {
        if (!activeCashRegister) return;

        const amount = Number(closedAmount);
        if (amount <= 0) {
            toast.error("La Caja debe tener una cantidad", { position: "top-center" });
            return;
        }

        const updateStatusCashRegisterPayload: CloseCashRegisterRequestDTO = {
            cashRegisterId: activeCashRegister.id,
            closedAmount: closedAmount ? Number(closedAmount) : 0,
            description: notes
        };
        closeCashRegister.mutate(updateStatusCashRegisterPayload);
    };

    function handleOpenCashRegister(openingAmount: number, onSuccess: () => void) {
        if (openingAmount < 0) {
            toast.error("La Caja debe tener una cantidad valida", { position: "top-center" });
            return;
        }

        const businessId = user?.business?.id;

        if (businessId == null) {
            toast.error("No se pudo obtener el negocio del usuario");
            return;
        }
        const payload: OpenCashRegisterRequestDTO = {
            openingAmount,
            businessId
        };

        openCashRegister.mutate(payload, { onSuccess });
    };

    const zeroMetric = {
        quantity: 0,
        amount: 0,
    };

    const defaultSummary = {
        sales: {
            total: zeroMetric,
            unpaid: zeroMetric,
            cash: zeroMetric,
            transfer: zeroMetric,
            card: zeroMetric,
        },
        products: [],
        adjustments: {
            discounts: zeroMetric,
            incomes: zeroMetric,
            expenses: zeroMetric,
        },
    };

    const summary = cashRegister?.summary ?? defaultSummary;

    const saleSummaryItems =
        [
            {
                label: "Total de ventas creadas",
                value: summary.sales.total,
            },
            {
                label: "Total de ventas sin pagar",
                value: summary.sales.unpaid,
            },
            {
                label: "Total de ventas pagadas en efectivo",
                value: summary.sales.cash,
            },
            {
                label: "Total de ventas pagadas por transferencia",
                value: summary.sales.transfer,
            },
            {
                label: "Total de ventas pagadas con tarjeta",
                value: summary.sales.card,
            },
        ];

    const adjustmentSummaryItems =
        [
            {
                label: "Total de Descuentos",
                value: summary.adjustments.discounts,
            },
            {
                label: "Ingresos",
                value: summary.adjustments.incomes,
            },
            {
                label: "Gastos",
                value: summary.adjustments.expenses,
            },
        ];

    const defaultProductSummaryItems = [
        {
            type: "PONCHE",
            label: "Total de Ponches",
            quantity: 0,
            amount: 0,
        },
        {
            type: "CAFE",
            label: "Total de Cafés",
            quantity: 0,
            amount: 0,
        },
        {
            type: "BOTANA",
            label: "Total de Botanas",
            quantity: 0,
            amount: 0,
        },
        {
            type: "ACCESORIO",
            label: "Total de Accesorios",
            quantity: 0,
            amount: 0,
        },
        {
            type: "ROPA",
            label: "Total de Ropa",
            quantity: 0,
            amount: 0,
        },
    ];

    const displayedProductSummaryItems = defaultProductSummaryItems.map((defaultItem) => {
        const productSummary = cashRegister?.summary?.products.find(
            (item) => item.type === defaultItem.type
        );

        return productSummary ?? defaultItem;
    });

    if (isUserPending || isFetching) {
        return (
            <div className="flex h-[calc(100vh-8rem)] flex-col justify-center gap-5 overflow-y-auto bg-bgKitchen dark:bg-background p-4 lg:h-[calc(100vh-3rem)] lg:p-6">
                <LoadingState
                    message="Cargando caja registradora..."
                    description="Estamos obteniendo la información de la caja registradora."
                />
            </div>
        );
    }

    if (isUserError || isCashRegistersError) {
        return (
            <div className="flex h-[calc(100vh-8rem)] flex-col justify-center gap-5 overflow-y-auto bg-bgKitchen dark:bg-background p-4 lg:h-[calc(100vh-3rem)] lg:p-6">
                <EmptyState
                    title="Error al cargar la caja registradora"
                    description="Ocurrió un error al obtener la información de la caja registradora. Por favor, intenta nuevamente.">
                </EmptyState>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-8rem)] flex-col gap-5 overflow-y-auto bg-bgKitchen dark:bg-background p-4 lg:h-[calc(100vh-3rem)] lg:p-6">
            {isUserPending || isFetching ? (
                <LoadingState
                    message="Cargando caja registradora..."
                    description="Estamos obteniendo la información de la caja registradora."
                    fullPage
                />
            ) : null}
            <div className='flex w-full flex-col gap-4 rounded-lg border border-secondary/15 bg-card px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex items-center gap-3'>
                    <span className='flex size-11 items-center justify-center rounded-lg bg-brown/10 text-brown ring-1 ring-secondary/20'>
                        <CircleDollarSign className='size-6' />
                    </span>
                    <div>
                        <div className='flex gap-2'>
                            <p className='text-sm font-medium text-muted-foreground'>Caja Inicial</p>
                            <p className='text-sm font-medium text-muted-foreground'>{formatAmount(selectedOpeningAmount ?? 0)}</p>
                        </div>
                        <div className='flex gap-2 items-center'>
                            <p className='text-base font-semibold capitalize text-foreground'>{formattedDate}</p>
                            {!isTodaySelected &&
                                <p
                                    className='text-xs pt-0.5 text-muted-foreground hover:text-foreground/80 hover:underline hover:cursor-pointer'
                                    onClick={() => setSelectedDate(todayDate)}
                                >
                                    Volver al dia de hoy
                                </p>}
                        </div>
                    </div>
                </div>
                <div className='flex items-center justify-between gap-4 sm:justify-end'>
                    <div className='text-right'>
                        <div className='flex gap-2 items-baseline justify-end'>
                            <p className='text-sm font-medium text-muted-foreground'>Total en Caja:</p>
                            <p className="text-3xl font-semibold text-brown">{formatAmount(expectedAmount ?? 0)}</p>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">Efectivo esperado en caja: {formatAmount(expectedCashAmount)}</p>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild className="">
                            <CalendarIcon className="size-10 cursor-pointer rounded-lg border border-secondary/20 bg-brown/10 p-2 text-brown shadow-sm transition-colors hover:bg-secondary/20" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-70 mr-15 items-center justify-center" align="start">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                className="w-full rounded-lg border"
                                captionLayout="dropdown"
                            />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className='grid w-full gap-4 xl:grid-cols-[1fr_1fr_1fr]'>
                <section className='overflow-hidden rounded-lg border border-border bg-card shadow-sm'>
                    <div className='flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3'>
                        <div className='flex items-center gap-2'>
                            <span className='flex size-8 items-center justify-center rounded-md bg-brown/10 text-brown'>
                                <ReceiptText className='size-4' />
                            </span>
                            <h2 className='text-base font-semibold text-foreground'>Ventas y ordenes</h2>
                        </div>
                        <span className='text-xs font-semibold uppercase text-muted-foreground'>Cant. / Total</span>
                    </div>
                    <div className='divide-y divide-border'>
                        {saleSummaryItems.map((item, index) =>
                            <div key={index} className='grid grid-cols-[minmax(0,1fr)_3.5rem_5.5rem] items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/25 sm:grid-cols-[minmax(0,1fr)_4rem_6rem]'>
                                <p className='text-sm font-medium text-foreground'>{item.label}</p>
                                <p className='text-center text-lg font-semibold text-foreground'>{item.value?.quantity}</p>
                                <p className='text-right text-lg font-semibold text-brown'>{formatAmount(item.value?.amount ?? 0)}</p>
                            </div>
                        )}
                    </div>
                </section>

                <section className='overflow-hidden rounded-lg border border-border bg-card shadow-sm'>
                    <div className='flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3'>
                        <div className='flex items-center gap-2'>
                            <span className='flex size-8 items-center justify-center rounded-md bg-brown/10 text-brown'>
                                <PackageCheck className='size-4' />
                            </span>
                            <h2 className='text-base font-semibold text-foreground'>Productos vendidos</h2>
                        </div>
                        <span className='text-xs font-semibold uppercase text-muted-foreground'>Cant. / Total</span>
                    </div>
                    <div className='divide-y divide-border'>
                        {displayedProductSummaryItems.map((item, index) =>
                            <div key={index} className='grid grid-cols-[minmax(0,1fr)_3.5rem_5.5rem] items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/25 sm:grid-cols-[minmax(0,1fr)_4rem_6rem]'>
                                <p className='text-sm font-medium text-foreground'>{item.label}</p>
                                <p className='text-center text-lg font-semibold text-foreground'>{item.quantity ?? 0}</p>
                                <p className='text-right text-lg font-semibold text-brown'>{formatAmount(item.amount) ?? 0}</p>
                            </div>
                        )}
                    </div>
                </section>

                <section className='overflow-hidden rounded-lg border border-border bg-card shadow-sm'>
                    <div className='flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3'>
                        <div className='flex items-center gap-2'>
                            <span className='flex size-8 items-center justify-center rounded-md bg-brown/10 text-brown'>
                                <ClipboardList className='size-4' />
                            </span>
                            <h2 className='text-base font-semibold text-foreground'>Ajustes</h2>
                        </div>
                        <span className='text-xs font-semibold uppercase text-muted-foreground'>Cant. / Total</span>
                    </div>
                    <div className='divide-y divide-border'>
                        {adjustmentSummaryItems.map((item, index) => {
                            return (
                                <div key={index} className='grid grid-cols-[minmax(0,1fr)_3.5rem_5.5rem] items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/25 sm:grid-cols-[minmax(0,1fr)_4rem_6rem]'>
                                    <p className='text-sm font-medium text-foreground'>{item.label}</p>
                                    <p className='text-center text-lg font-semibold text-foreground'>{item.value?.quantity}</p>
                                    <p className='text-right text-lg font-semibold text-brown'>{formatAmount(item.value?.amount ?? 0)}</p>
                                </div>)
                        })}
                    </div>
                </section>
            </div>
            <div className='flex w-full gap-3 justify-end'>
                {activeCashRegister ? (
                    <>
                        <EditCashRegisterModal
                            cashRegister={activeCashRegister}
                            onEditCashRegister={handleEditCashRegister}
                        />
                        <CloseCashRegisterModal
                            onCloseCashRegister={handleCloseCashRegister}
                            setClosedAmount={setClosedAmount}
                            setNotes={setNotes}
                        />
                    </>
                ) : canOpenCashRegister && (
                    <OpenCashRegisterModal onOpenCashRegister={handleOpenCashRegister} />
                )}
            </div>
            {/* {isTodaySelected && cashRegister?.status === false && (
                <div className='flex w-full gap-3 justify-end'>
                    <AppButton
                        onClick={handleReopenCashRegister}
                        className='px-5 cursor-pointer'
                    >
                        Reabrir Caja
                    </AppButton>
                </div>
            )} */}
        </div>
    )
}
