import { useMemo } from "react";
import useAuth from "./useAuth";

const useShop = () => {
    const { user } = useAuth();

    return useMemo(() => {
        const shop = user?.shop ?? null;
        const shopId = user?.shopId ?? shop?.id ?? null;
        const isDemo = shop?.shopType === "DEMO";
        const demoExpiresAt = shop?.demoExpiresAt
            ? new Date(shop.demoExpiresAt)
            : null;
        const isDemoExpired = Boolean(
            isDemo && (!demoExpiresAt || demoExpiresAt <= new Date())
        );

        return {
            shop,
            shopId,
            businessCategory: shop?.businessCategory ?? null,
            status: shop?.status ?? null,
            isDemo,
            demoExpiresAt,
            isDemoExpired,
            hasShop: Boolean(shopId && shop),
        };
    }, [user]);
};

export default useShop;
