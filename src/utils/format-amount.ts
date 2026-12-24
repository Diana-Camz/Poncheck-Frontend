export const formatAmount = (num: number) => {
    return num.toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN",
    })
}