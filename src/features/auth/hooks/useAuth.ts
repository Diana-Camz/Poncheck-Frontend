import { useMutation, useQueryClient, } from "@tanstack/react-query";
import { useCashRegisterStore } from "@/features/cash-register/store/cash-register.store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "../store/auth.store";
import { queryClient } from "@/lib/tanstack-query/react-query";
import { login, logout } from "../api/auth.api";
import { useCartStore } from "@/features/sales/store/sales.store";

const clearCart = useCartStore.getState().clearCart;

export function clearSession() {
    queryClient.clear();
    localStorage.removeItem("token");
    useAuthStore.getState().setUser(null);
    useCashRegisterStore.getState().clear();
    useCashRegisterStore.persist.clearStorage();
    clearCart();
}

export function useLogin() {
    const router = useRouter();
    return useMutation({
        mutationFn: login,
        onSuccess: (response) => {
            localStorage.setItem("token", response.jwtToken);
            useAuthStore.getState().setUser(response);
            router.replace("/new-sale");
            toast.success("Sesion iniciada corectamente");
        },
        onError: () => {
            toast.error("Error al iniciar sesion, por favor intenta de nuevo.", { position: "top-center" });
            clearSession();
        }
    })
}

export function useLogout() {
    const queryClient = useQueryClient();
    const router = useRouter();
    const user = useAuthStore(state => state.user);
    return useMutation({
        mutationFn: logout,
        onSettled: () => {
            clearSession();
            queryClient.clear();
            router.replace("/signin");
            console.log(user)
        }
    })
}
