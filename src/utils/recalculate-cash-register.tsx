import { CashRegisterResponse, CashRegisterSummary, } from "@/features/cash-register/types/cash-register.types";
import { SaleResponse } from "@/features/sales/types/sales.types";

export const recalculateCashRegisterSummary = (
    salesForThisRegister: SaleResponse[],
    transactionsForThisRegister: CashRegisterResponse["transactions"]
): CashRegisterSummary => {


    const zeroMetric = () => ({
        quantity: 0,
        amount: 0,
    });

    const summary: CashRegisterSummary = {
        sales: {
            total: zeroMetric(),
            unpaid: zeroMetric(),
            cash: zeroMetric(),
            transfer: zeroMetric(),
            card: zeroMetric(),
        },
        products: [],
        adjustments: {
            discounts: zeroMetric(),
            incomes: zeroMetric(),
            expenses: zeroMetric(),
        },
    };

    const productLabels: Record<string, string> = {
        PONCHE: "Total de Ponches",
        CAFE: "Total de Cafés",
        BOTANA: "Total de Botanas",
        ACCESORIO: "Total de Accesorios",
        ROPA: "Total de Ropa",
    };

    const productsByType = new Map<
        string,
        CashRegisterSummary["products"][number]
    >();


    for (const sale of salesForThisRegister) {

        if (sale.cancelled != null) continue;

        summary.sales.total.quantity += 1;
        summary.sales.total.amount += sale.total;

        switch (sale.paymentMethod) {
            case "NONE":
                summary.sales.unpaid.quantity += 1;
                summary.sales.unpaid.amount += sale.total;
                break;

            case "CASH":
                summary.sales.cash.quantity += 1;
                summary.sales.cash.amount += sale.total;
                break;

            case "TRANSFER":
                summary.sales.transfer.quantity += 1;
                summary.sales.transfer.amount += sale.total;
                break;

            case "CARD":
                summary.sales.card.quantity += 1;
                summary.sales.card.amount += sale.total;
                break;
        }

        for (const item of sale.items) {
            const type = item.product.category;

            let productSummary = productsByType.get(type);

            if (!productSummary) {
                productSummary = {
                    type,
                    label: productLabels[type] ?? `Total de ${type}`,
                    quantity: 0,
                    amount: 0,
                };

                productsByType.set(type, productSummary);
            }

            productSummary.quantity += item.quantity;
            productSummary.amount += item.subtotal;
        }
    }

    summary.products = Array.from(productsByType.values());

    for (const transaction of transactionsForThisRegister) {
        switch (transaction.typeCashMovement) {
            case "DEPOSIT":
                summary.adjustments.incomes.quantity += 1;
                summary.adjustments.incomes.amount += transaction.amount;
                break;

            case "EXPENSE":
                summary.adjustments.expenses.quantity += 1;
                summary.adjustments.expenses.amount += transaction.amount;
                break;
        }
    }
    return summary;
}