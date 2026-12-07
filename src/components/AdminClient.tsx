"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  ShoppingBag,
  ListOrdered,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  Settings,
  LogOut,
  Search,
  CheckCircle,
  Clock,
  Truck,
  RotateCcw,
  User,
  X,
  RefreshCw,
  Upload,
  Loader2,
  Save,
  FileText,
  Download,
  Smartphone,
} from "lucide-react";
import { useShop, ProductVariant } from "@/context/ShopContext";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  priceINR: number;
  priceKWD: number;
  packWeight: number;
  weightUnit: string;
}

interface Order {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  country: string;
  subtotalINR: number;
  subtotalKWD: number;
  deliveryCharge: number;
  totalINR: number;
  totalKWD: number;
  paymentStatus: string;
  orderStatus: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  createdAt: string;
  items: OrderItem[];
}

interface Product {
  id: string;
  name: string;
  teluguName?: string | null;
  description?: string | null;
  imageUrl: string;
  images?: string[];
  sortOrder?: number;
  packWeight: number;
  weightUnit: string;
  priceINR: number;
  priceKWD: number;
  slashPriceINR?: number | null;
  promoBanner?: string | null;
  stock: number;
  isFeatured: boolean;
  isActive: boolean;
  categoryId: string;
  category?: { name: string; slug: string } | null;
  variants?: ProductVariant[] | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
}

interface PromoCode {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FLAT_INR";
  discountValue: number;
  minOrderValueINR: number;
  maxDiscountINR?: number | null;
  isActive: boolean;
  usageLimit?: number | null;
  usageCount: number;
  expiresAt?: string | null;
}

export default function AdminClient() {
  const router = useRouter();
  const { addToast } = useShop();

  const [activeTab, setActiveTab] = useState<"dashboard" | "orders" | "products" | "promocodes" | "categories" | "settings">("dashboard");

  // Global states
  const [stats, setStats] = useState({ ordersCount: 0, productsCount: 0, totalRevenue: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [promocodes, setPromocodes] = useState<PromoCode[]>([]);
  const [kwdRate, setKwdRate] = useState<number>(275.5);
  const [promoBannerSetting, setPromoBannerSetting] = useState<string>("🚚 Express Shipping Across India  |  WhatsApp Orders: +91 6300 859 856  |  Ships to Kuwait 🇰🇼");
  const [festivalPopup, setFestivalPopup] = useState({
    isActive: false,
    imageUrl: "",
    linkUrl: "",
  });
  const [isUploadingPopup, setIsUploadingPopup] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingCategoryId, setUploadingCategoryId] = useState<string | null>(null);
  const [isSavingBanner, setIsSavingBanner] = useState(false);
  const [heroImages, setHeroImages] = useState({ slide0: "", slide1: "", slide2: "" });
  const [isSavingHeroImages, setIsSavingHeroImages] = useState(false);
  const [isUploadingHeroSlide, setIsUploadingHeroSlide] = useState<number | null>(null);

  // Category management
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [addCategoryForm, setAddCategoryForm] = useState({ name: "", slug: "", imageUrl: "" });
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const [bannerContent, setBannerContent] = useState({
    title1: "Imported from Kuwait,",
    title2: "Delivered Directly to You",
    description: "Rozana Global links Indian customers to authentic Gulf products — premium Saudi dates, Gulf chocolates, Axe perfume oils, and more via our direct trade desk.",
    stat1Val: "₹600", stat1Label: "Flat Pack & Ship Charge",
    stat2Val: "100%", stat2Label: "Genuine Import Guarantee",
    stat3Val: "2 Days", stat3Label: "Average Dispatch Time",
    whatsapp: "916300859856",
    imageUrl: "/images/products/Dates Mabroom saudi.jpg",
    pdfUrl: "",
    pdfButtonText: "Download Catalog (PDF)",
  });

  const [loading, setLoading] = useState(true);

  // Filters
  const [orderFilterStatus, setOrderFilterStatus] = useState("ALL");
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("");

  // Promo Code Modal Form states
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoModalMode, setPromoModalMode] = useState<"add" | "edit">("add");
  const [editingPromoId, setEditingPromoId] = useState("");
  const [promoForm, setPromoForm] = useState({
    code: "",
    discountType: "PERCENTAGE",
    discountValue: "",
    minOrderValueINR: "0",
    maxDiscountINR: "",
    isActive: true,
    usageLimit: "",
    expiresAt: "",
  });

  // Product Edit Modal Form states
  const [showProductModal, setShowProductModal] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingProductId, setEditingProductId] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [prodForm, setProdForm] = useState<{
    name: string;
    teluguName: string;
    description: string;
    imageUrl: string;
    images: string[];
    sortOrder: string;
    packWeight: string;
    weightUnit: string;
    priceINR: string;
    priceKWD: string;
    slashPriceINR: string;
    promoBanner: string;
    stock: string;
    isFeatured: boolean;
    isActive: boolean;
    categoryId: string;
    variants: ProductVariant[];
  }>({
    name: "",
    teluguName: "",
    description: "",
    imageUrl: "",
    images: [],
    sortOrder: "0",
    packWeight: "1.0",
    weightUnit: "KG",
    priceINR: "500",
    priceKWD: "1.8",
    slashPriceINR: "",
    promoBanner: "",
    stock: "100",
    isFeatured: false,
    isActive: true,
    categoryId: "",
    variants: [],
  });

  // Order Details Modal states
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Fetch initial data
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Load Stats
      const statsRes = await fetch("/api/admin/stats");
      const statsData = await statsRes.json();
      if (statsRes.ok) {
        setStats(statsData.stats);
      }

      // 2. Load Products
      const prodRes = await fetch("/api/admin/products");
      const prodData = await prodRes.json();
      if (prodRes.ok) {
        setProducts(prodData.products);
      }

      // 3. Load Categories
      const catRes = await fetch("/api/admin/categories");
      const catData = await catRes.json();
      if (catRes.ok) {
        setCategories(catData.categories);
        if (catData.categories.length > 0 && !prodForm.categoryId) {
          setProdForm((prev) => ({ ...prev, categoryId: catData.categories[0].id }));
        }
      }

      // 4. Load Orders
      const ordersRes = await fetch("/api/admin/orders");
      const ordersData = await ordersRes.json();
      if (ordersRes.ok) {
        setOrders(ordersData.orders);
      }

      // 5. Load Currency Rate
      const currencyRes = await fetch("/api/currency");
      const currencyData = await currencyRes.json();
      if (currencyRes.ok) {
        setKwdRate(currencyData.rate);
      }

      // 6. Load Promo Banner
      const promoRes = await fetch("/api/admin/settings?key=PROMO_BANNER");
      const promoData = await promoRes.json();
      if (promoRes.ok && promoData.setting?.value) {
        setPromoBannerSetting(promoData.setting.value);
      }

      // 8. Load Festival Popup
      const popupRes = await fetch("/api/admin/settings?key=FESTIVAL_POPUP_SETTINGS");
      const popupData = await popupRes.json();
      if (popupRes.ok && popupData.setting?.value) {
        try {
          setFestivalPopup(JSON.parse(popupData.setting.value));
        } catch (e) {}
      }

      // 9. Load Kuwait Banner
      const bannerRes = await fetch("/api/admin/settings?key=KUWAIT_BANNER");
      const bannerData = await bannerRes.json();
      if (bannerRes.ok && bannerData.setting?.value) {
        try {
          const parsed = JSON.parse(bannerData.setting.value);
          setBannerContent((prev) => ({ ...prev, ...parsed }));
        } catch (e) {}
      }

      // 10. Load Hero Images
      const heroRes = await fetch("/api/admin/settings?key=HERO_IMAGES");
      const heroData = await heroRes.json();
      if (heroRes.ok && heroData.setting?.value) {
        try {
          setHeroImages(JSON.parse(heroData.setting.value));
        } catch (e) {}
      }

      // 7. Load Promo Codes
      const codesRes = await fetch("/api/admin/promocodes");
      const codesData = await codesRes.json();
      if (codesRes.ok) {
        setPromocodes(codesData.promocodes);
      }
    } catch (err) {
      console.error("Failed to load admin dashboard data", err);
      addToast("Failed to fetch dashboard data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      loadDashboardData();
    });
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        addToast("Logged out successfully.", "info");
        router.push("/admin/login");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Hero Images
  const handleSaveHeroImages = async () => {
    setIsSavingHeroImages(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "HERO_IMAGES", value: JSON.stringify(heroImages) }),
      });
      if (res.ok) addToast("Hero images saved! Redeploy or wait for cache to refresh.", "success");
      else addToast("Failed to save hero images.", "error");
    } catch { addToast("Network error", "error"); }
    finally { setIsSavingHeroImages(false); }
  };

  const handleHeroSlideUpload = async (slideIndex: number, file: File) => {
    setIsUploadingHeroSlide(slideIndex);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        const key = `slide${slideIndex}` as keyof typeof heroImages;
        setHeroImages((prev) => ({ ...prev, [key]: data.imageUrl }));
        addToast(`Slide ${slideIndex + 1} image uploaded!`, "success");
      } else { addToast(data.error || "Upload failed", "error"); }
    } catch { addToast("Upload error", "error"); }
    finally { setIsUploadingHeroSlide(null); }
  };

  // Add Category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingCategory(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addCategoryForm),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)));
        addToast(`Category "${data.category.name}" created!`, "success");
        setShowAddCategoryModal(false);
        setAddCategoryForm({ name: "", slug: "", imageUrl: "" });
      } else { addToast(data.error || "Failed to create category", "error"); }
    } catch { addToast("Network error", "error"); }
    finally { setIsAddingCategory(false); }
  };

  // Edit Category Name
  const handleSaveCategoryName = async (catId: string) => {
    if (!editingCategoryName.trim()) return;
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: catId, name: editingCategoryName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories((prev) => prev.map((c) => c.id === catId ? { ...c, name: data.category.name } : c));
        addToast("Category name updated!", "success");
        setEditingCategoryId(null);
      } else { addToast(data.error || "Failed to rename", "error"); }
    } catch { addToast("Network error", "error"); }
  };

  // Update Exchange Rate
  const handleUpdateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/currency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rate: kwdRate }),
      });
      if (res.ok) {
        addToast("Exchange rate updated manually.", "success");
      } else {
        addToast("Failed to update rate.", "error");
      }
    } catch (err) {
      addToast("Connection error", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update Festival Popup
  const handleUpdateFestivalPopup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "FESTIVAL_POPUP_SETTINGS", value: JSON.stringify(festivalPopup) }),
      });
      if (res.ok) {
        addToast("Festival Popup updated successfully.", "success");
      } else {
        addToast("Failed to update festival popup.", "error");
      }
    } catch (err) {
      addToast("Connection error", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFestivalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPopup(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setFestivalPopup((prev) => ({ ...prev, imageUrl: data.imageUrl }));
        addToast("Image uploaded successfully!", "success");
      } else {
        addToast(data.error || "Failed to upload image.", "error");
      }
    } catch (err) {
      addToast("Network error during upload.", "error");
    } finally {
      setIsUploadingPopup(false);
    }
  };

  // Update Promo Banner
  const handleUpdatePromoBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "PROMO_BANNER", value: promoBannerSetting }),
      });
      if (res.ok) {
        addToast("Promo banner updated successfully.", "success");
      } else {
        addToast("Failed to update promo banner.", "error");
      }
    } catch (err) {
      addToast("Connection error", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Promo Code Handlers
  const openAddPromo = () => {
    setPromoModalMode("add");
    setEditingPromoId("");
    setPromoForm({
      code: "",
      discountType: "PERCENTAGE",
      discountValue: "",
      minOrderValueINR: "0",
      maxDiscountINR: "",
      isActive: true,
      usageLimit: "",
      expiresAt: "",
    });
    setShowPromoModal(true);
  };

  const openEditPromo = (promo: PromoCode) => {
    setPromoModalMode("edit");
    setEditingPromoId(promo.id);
    setPromoForm({
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue.toString(),
      minOrderValueINR: promo.minOrderValueINR.toString(),
      maxDiscountINR: promo.maxDiscountINR ? promo.maxDiscountINR.toString() : "",
      isActive: promo.isActive,
      usageLimit: promo.usageLimit ? promo.usageLimit.toString() : "",
      expiresAt: promo.expiresAt ? new Date(promo.expiresAt).toISOString().split('T')[0] : "",
    });
    setShowPromoModal(true);
  };

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = "/api/admin/promocodes";
      const method = promoModalMode === "add" ? "POST" : "PUT";
      
      const payload = {
        id: promoModalMode === "edit" ? editingPromoId : undefined,
        code: promoForm.code,
        discountType: promoForm.discountType,
        discountValue: parseFloat(promoForm.discountValue),
        minOrderValueINR: parseFloat(promoForm.minOrderValueINR) || 0,
        maxDiscountINR: promoForm.maxDiscountINR ? parseFloat(promoForm.maxDiscountINR) : null,
        usageLimit: promoForm.usageLimit ? parseInt(promoForm.usageLimit) : null,
        expiresAt: promoForm.expiresAt ? new Date(promoForm.expiresAt).toISOString() : null,
        isActive: promoForm.isActive,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        addToast(`Promo code ${promoModalMode === "add" ? "created" : "updated"} successfully!`, "success");
        setShowPromoModal(false);
        // Refresh
        const codesRes = await fetch("/api/admin/promocodes");
        if (codesRes.ok) setPromocodes((await codesRes.json()).promocodes);
      } else {
        addToast(data.error || "Failed to save promo code", "error");
      }
    } catch (err) {
      addToast("Failed to save promo code", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (!confirm("Are you sure you want to delete this promo code?")) return;
    try {
      const res = await fetch(`/api/admin/promocodes?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        addToast("Promo code deleted", "success");
        setPromocodes((prev) => prev.filter((p) => p.id !== id));
      } else {
        addToast("Failed to delete promo code", "error");
      }
    } catch (err) {
      addToast("Failed to delete promo code", "error");
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, status: string, isPayment = false) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          [isPayment ? "paymentStatus" : "orderStatus"]: status,
        }),
      });

      if (res.ok) {
        addToast(`Order ${isPayment ? "payment" : "delivery"} status updated.`, "success");
        
        // Refresh local orders list
        setOrders((prev) =>
          prev.map((o) => {
            if (o.id === orderId) {
              return {
                ...o,
                [isPayment ? "paymentStatus" : "orderStatus"]: status,
              };
            }
            return o;
          })
        );

        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) =>
            prev
              ? {
                  ...prev,
                  [isPayment ? "paymentStatus" : "orderStatus"]: status,
                }
              : null
          );
        }
      } else {
        addToast("Failed to update order status.", "error");
      }
    } catch (err) {
      addToast("Network error.", "error");
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderId.slice(-6).toUpperCase()}? This action cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/orders?orderId=${orderId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        addToast("Order deleted successfully.", "success");
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(null);
        }
      } else {
        addToast(data.error || "Failed to delete order.", "error");
      }
    } catch {
      addToast("Error deleting order.", "error");
    }
  };

  // Product Delete
  const handleDeleteProduct = async (prodId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/admin/products?id=${prodId}`, { method: "DELETE" });
      if (res.ok) {
        addToast("Product deleted successfully.", "success");
        setProducts((prev) => prev.filter((p) => p.id !== prodId));
      } else {
        addToast("Failed to delete product.", "error");
      }
    } catch (err) {
      addToast("Network error.", "error");
    }
  };

  // Product Add/Edit Submit
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (prodForm.images.length < 1 || prodForm.images.length > 5) {
      addToast("Please upload at least 1 image and at most 5 images.", "error");
      return;
    }

    setIsSubmitting(true);
    const body = {
      id: editingProductId,
      name: prodForm.name,
      teluguName: prodForm.teluguName || null,
      description: prodForm.description || null,
      imageUrl: prodForm.images[0] || "/images/placeholder.jpg",
      images: prodForm.images,
      sortOrder: parseInt(prodForm.sortOrder) || 0,
      packWeight: parseFloat(prodForm.packWeight),
      weightUnit: prodForm.weightUnit,
      priceINR: parseFloat(prodForm.priceINR),
      priceKWD: parseFloat(prodForm.priceKWD),
      slashPriceINR: prodForm.slashPriceINR !== "" ? prodForm.slashPriceINR : null,
      promoBanner: prodForm.promoBanner || null,
      stock: parseInt(prodForm.stock),
      isFeatured: prodForm.isFeatured,
      isActive: prodForm.isActive,
      categoryId: prodForm.categoryId,
      variants: prodForm.variants.map((v) => ({
        packWeight: parseFloat(String(v.packWeight)),
        weightUnit: v.weightUnit,
        priceINR: parseFloat(String(v.priceINR)),
        priceKWD: parseFloat(String(v.priceKWD)),
        stock: parseInt(String(v.stock)),
      })),
    };

    try {
      const res = await fetch("/api/admin/products", {
        method: modalMode === "add" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        addToast(
          `Product ${modalMode === "add" ? "created" : "updated"} successfully!`,
          "success"
        );
        setShowProductModal(false);
        // Refresh products list
        loadDashboardData();
      } else {
        addToast(data.error || "Failed to save product.", "error");
      }
    } catch (err) {
      addToast("Connection error.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (prodForm.images.length >= 5) {
      addToast("Maximum of 5 images allowed.", "error");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setProdForm((prev) => {
          const newImages = [...prev.images, data.imageUrl];
          return {
            ...prev,
            images: newImages,
            imageUrl: newImages[0] || prev.imageUrl,
          };
        });
        addToast("Image uploaded successfully!", "success");
      } else {
        addToast(data.error || "Failed to upload image.", "error");
      }
    } catch (err) {
      addToast("Network error during upload.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  // Trigger Edit Modal
  const openEditProduct = (prod: Product) => {
    setModalMode("edit");
    setEditingProductId(prod.id);
    setProdForm({
      name: prod.name,
      teluguName: prod.teluguName || "",
      description: prod.description || "",
      imageUrl: prod.imageUrl,
      images: prod.images && prod.images.length > 0 ? prod.images : (prod.imageUrl ? [prod.imageUrl] : []),
      sortOrder: (prod.sortOrder !== undefined ? prod.sortOrder : 0).toString(),
      packWeight: prod.packWeight.toString(),
      weightUnit: prod.weightUnit,
      priceINR: prod.priceINR.toString(),
      priceKWD: prod.priceKWD.toString(),
      slashPriceINR: prod.slashPriceINR ? prod.slashPriceINR.toString() : "",
      promoBanner: prod.promoBanner || "",
      stock: prod.stock.toString(),
      isFeatured: prod.isFeatured,
      isActive: prod.isActive,
      categoryId: prod.categoryId,
      variants: (prod.variants as ProductVariant[]) || [],
    });
    setShowProductModal(true);
  };

  // Trigger Add Modal
  const openAddProduct = () => {
    setModalMode("add");
    setProdForm({
      name: "",
      teluguName: "",
      description: "",
      imageUrl: "",
      images: [],
      sortOrder: "0",
      packWeight: "1.0",
      weightUnit: "KG",
      priceINR: "500",
      priceKWD: "1.8",
      slashPriceINR: "",
      promoBanner: "",
      stock: "100",
      isFeatured: false,
      isActive: true,
      categoryId: categories.length > 0 ? categories[0].id : "",
      variants: [],
    });
    setShowProductModal(true);
  };

  const addVariantRow = () => {
    setProdForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          packWeight: 250,
          weightUnit: "Grams",
          priceINR: 50,
          priceKWD: 0.18,
          stock: 100,
        },
      ],
    }));
  };

  const updateVariantRow = (idx: number, field: keyof ProductVariant, val: string | number) => {
    setProdForm((prev) => {
      const newVariants = [...prev.variants];
      newVariants[idx] = {
        ...newVariants[idx],
        [field]: val,
      };
      return {
        ...prev,
        variants: newVariants,
      };
    });
  };

  const removeVariantRow = (idx: number) => {
    setProdForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  // Filter Orders list
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = orderFilterStatus === "ALL" || o.orderStatus === orderFilterStatus;
      const query = orderSearchQuery.toLowerCase().trim();
      const matchesSearch =
        query === "" ||
        o.customerName.toLowerCase().includes(query) ||
        o.phone.includes(query) ||
        (o.email ? o.email.toLowerCase().includes(query) : false) ||
        o.id.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderFilterStatus, orderSearchQuery]);

  // Filter Products list
  const filteredProducts = useMemo(() => {
    const query = productSearchQuery.toLowerCase().trim();
    const filtered = products.filter((p) => {
      const matchesSearch =
        query === "" ||
        p.name.toLowerCase().includes(query) ||
        (p.teluguName && p.teluguName.toLowerCase().includes(query));
      const matchesCategory =
        productCategoryFilter === "" ||
        p.category?.slug === productCategoryFilter;
      return matchesSearch && matchesCategory;
    });

    const CATEGORY_ORDER = ["honey", "dry-fruits", "dates", "spices", "chocolates", "imported-foods", "perfumes-saffron"];

    return [...filtered].sort((a, b) => {
      const aSlug = a.category?.slug || "";
      const bSlug = b.category?.slug || "";

      const aIndex = CATEGORY_ORDER.indexOf(aSlug);
      const bIndex = CATEGORY_ORDER.indexOf(bSlug);

      if (aIndex !== bIndex) {
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
      }

      const aOrder = a.sortOrder !== undefined ? a.sortOrder : 0;
      const bOrder = b.sortOrder !== undefined ? b.sortOrder : 0;
      if (aOrder !== bOrder) return aOrder - bOrder;

      return a.name.localeCompare(b.name);
    });
  }, [products, productSearchQuery, productCategoryFilter]);

  // Per-product order count (how many times each product was ordered)
  const productOrderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const order of orders) {
      for (const item of order.items) {
        counts[item.name] = (counts[item.name] || 0) + item.quantity;
      }
    }
    return counts;
  }, [orders]);

  const orderStatuses = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
  const paymentStatuses = ["PENDING", "PAID", "FAILED"];

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream text-brand-brown font-sans flex flex-col items-center justify-center gap-2">
        <RefreshCw className="h-8 w-8 animate-spin text-brand-gold" />
        <span className="text-sm font-semibold tracking-wide">Loading Admin Console...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-brown font-sans flex flex-col md:flex-row">
      
      {/* Sidebar Nav */}
      <aside className="w-full md:w-64 bg-brand-brown text-brand-beige border-b md:border-b-0 md:border-r border-brand-gold/15 shrink-0 flex flex-col md:h-screen">
        <div className="flex-1 overflow-y-auto py-6 space-y-8 scrollbar-hide">
          {/* Admin title */}
          <div className="px-6">
            <span className="font-serif text-xl font-bold tracking-wide text-brand-cream">
              Rozana Console
            </span>
            <span className="block text-[8px] tracking-[0.2em] text-brand-gold font-bold uppercase leading-none mt-1">
              Store Control Panel
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-brand-gold text-brand-cream border-l-4 border-brand-brown"
                  : "hover:bg-brand-cream/10"
              }`}
            >
              <BarChart3 className="h-4.5 w-4.5" /> Dashboard
            </button>
            
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === "orders"
                  ? "bg-brand-gold text-brand-cream border-l-4 border-brand-brown"
                  : "hover:bg-brand-cream/10"
              }`}
            >
              <ListOrdered className="h-4.5 w-4.5" /> Orders ({orders.length})
            </button>

            <button
              onClick={() => setActiveTab("products")}
              className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === "products"
                  ? "bg-brand-gold text-brand-cream border-l-4 border-brand-brown"
                  : "hover:bg-brand-cream/10"
              }`}
            >
              <ShoppingBag className="h-4.5 w-4.5" /> Products ({products.length})
            </button>
            <button
              onClick={() => setActiveTab("promocodes")}
              className={`w-full flex items-center gap-3 px-4 py-3 border-2 border-transparent transition-all rounded-none uppercase font-heading ${
                activeTab === "promocodes"
                  ? "bg-brand-cream border-brand-brown text-brand-brown shadow-[4px_4px_0_0_var(--brand-gold)]"
                  : "text-brand-cream hover:bg-[#34241d]"
              }`}
            >
              <DollarSign className={`h-5 w-5 ${activeTab === "promocodes" ? "text-brand-gold" : ""}`} />
              <span className="font-bold text-sm tracking-widest hidden md:inline">Promocodes</span>
            </button>

            <button
              onClick={() => setActiveTab("categories")}
              className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === "categories"
                  ? "bg-brand-gold text-brand-cream border-l-4 border-brand-brown"
                  : "hover:bg-brand-cream/10"
              }`}
            >
              <ShoppingBag className="h-4.5 w-4.5" /> Categories
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-brand-gold text-brand-cream border-l-4 border-brand-brown"
                  : "hover:bg-brand-cream/10"
              }`}
            >
              <Settings className="h-4.5 w-4.5" /> Settings & Rate
            </button>

            <Link
              href="/admin/services"
              className="px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors hover:bg-brand-cream/10 text-emerald-300 border-t border-brand-cream/10 mt-2"
            >
              <Smartphone className="h-4.5 w-4.5 text-emerald-400" />
              <span>Kuwait Services 🇰🇼</span>
            </Link>
          </nav>
        </div>

        {/* Footer info & logout */}
        <div className="px-6 py-6 space-y-4 border-t border-brand-gold/15 shrink-0">
          <div className="flex items-center gap-3 text-xs text-brand-beige/60 font-medium">
            <User className="h-4 w-4 text-brand-gold" />
            <span>Rozana Global Desk</span>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full py-2.5 bg-red-950/40 hover:bg-red-900 border border-red-800 text-brand-cream text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto scrollbar-hide max-w-7xl mx-auto w-full">
        
        {/* Tab 1: Dashboard Overview */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gold/15 pb-4">
              <h2 className="font-serif text-2xl font-bold">Metrics Dashboard</h2>
              <button
                onClick={loadDashboardData}
                className="mt-2 sm:mt-0 px-4 py-2 border border-brand-gold/25 text-brand-brown hover:bg-brand-beige/50 text-xs font-bold rounded transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
            </div>

            {/* Widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-brand-cream border border-brand-gold/15 p-6 rounded-lg luxury-shadow flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold">
                  <DollarSign className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-brand-brown/50 uppercase tracking-wider">Total Revenue (PAID)</p>
                  <p className="text-2xl font-bold text-[#1E4620]">₹{stats.totalRevenue.toLocaleString("en-IN")}</p>
                </div>
              </div>

              <div className="bg-brand-cream border border-brand-gold/15 p-6 rounded-lg luxury-shadow flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold">
                  <ListOrdered className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-brand-brown/50 uppercase tracking-wider">Total Orders</p>
                  <p className="text-2xl font-bold">{stats.ordersCount}</p>
                </div>
              </div>

              <div className="bg-brand-cream border border-brand-gold/15 p-6 rounded-lg luxury-shadow flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-brand-brown/50 uppercase tracking-wider">Products Count</p>
                  <p className="text-2xl font-bold">{stats.productsCount}</p>
                </div>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-brand-cream border border-brand-gold/15 rounded-lg overflow-hidden luxury-shadow">
              <h3 className="font-serif text-lg font-bold p-5 bg-[#F5EBE6]/30 border-b border-brand-gold/10">
                Recent Orders
              </h3>
              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full border-collapse text-sm text-left">
                  <thead>
                    <tr className="bg-[#F5EBE6]/15 border-b border-brand-gold/10 text-xs font-bold uppercase tracking-wider text-brand-brown/60">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Total Amount</th>
                      <th className="p-4">Delivery Status</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-gold/5">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="hover:bg-brand-beige/10">
                        <td className="p-4 font-mono font-bold text-xs uppercase">#{order.id.slice(-6)}</td>
                        <td className="p-4 font-semibold">{order.customerName}</td>
                        <td className="p-4">
                          <span className="font-bold text-[#1E4620]">₹{order.totalINR.toLocaleString("en-IN")}</span>
                          <span className="text-[10px] text-brand-brown/50 block font-normal">
                            {order.items?.length || 0} Categories ({order.items?.reduce((acc, it) => acc + it.quantity, 0) || 0} Packs)
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                            order.orderStatus === "DELIVERED"
                              ? "bg-emerald-100 text-emerald-800"
                              : order.orderStatus === "CANCELLED"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                            order.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-xs text-brand-brown/50">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-brand-brown/40">
                          No recent orders available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Orders Manager */}
        {activeTab === "orders" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gold/15 pb-4 gap-4">
              <h2 className="font-serif text-2xl font-bold">Manage Orders</h2>
              
              {/* Order search and filters */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-brown/40" />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-brand-cream border border-brand-gold/25 rounded-md text-xs text-brand-brown focus:outline-none"
                  />
                </div>

                <select
                  value={orderFilterStatus}
                  onChange={(e) => setOrderFilterStatus(e.target.value)}
                  className="bg-brand-cream border border-brand-gold/25 text-brand-brown text-xs py-2 px-3 rounded-md focus:outline-none cursor-pointer"
                >
                  <option value="ALL">Status: All</option>
                  {orderStatuses.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-brand-cream border border-brand-gold/15 rounded-lg overflow-hidden luxury-shadow">
              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full border-collapse text-sm text-left">
                  <thead>
                    <tr className="bg-[#F5EBE6]/20 border-b border-brand-gold/10 text-xs font-bold uppercase tracking-wider text-brand-brown/60">
                      <th className="p-4">ID</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Country</th>
                      <th className="p-4">Total Price</th>
                      <th className="p-4">Delivery Status</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-gold/5">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-brand-beige/10">
                        <td className="p-4 font-mono font-bold text-xs uppercase">#{order.id.slice(-6)}</td>
                        <td className="p-4 text-xs whitespace-nowrap text-brand-brown/70 font-medium">
                          <div>
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                          <div className="text-[10px] text-brand-brown/45">
                            {new Date(order.createdAt).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </div>
                        </td>
                        <td className="p-4 font-semibold">{order.customerName}</td>
                        <td className="p-4">{order.phone}</td>
                        <td className="p-4 text-xs">{order.country}</td>
                        <td className="p-4">
                          <div className="font-bold text-stone-900">₹{order.totalINR.toLocaleString("en-IN")}</div>
                          <span className="text-[10px] text-brand-brown/50 block font-normal">
                            {order.items?.length || 0} Categories ({order.items?.reduce((acc, it) => acc + it.quantity, 0) || 0} Packs)
                          </span>
                        </td>
                        <td className="p-4">
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className="bg-brand-cream border border-brand-gold/15 text-[10px] font-bold p-1 rounded focus:outline-none cursor-pointer"
                          >
                            {orderStatuses.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-4">
                          <select
                            value={order.paymentStatus}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value, true)}
                            className="bg-brand-cream border border-brand-gold/15 text-[10px] font-bold p-1 rounded focus:outline-none cursor-pointer"
                          >
                            {paymentStatuses.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="px-2.5 py-1 bg-brand-brown hover:bg-brand-gold text-brand-cream text-[10px] font-bold rounded transition-colors cursor-pointer whitespace-nowrap"
                            >
                              View Receipt
                            </button>
                            <button
                              onClick={() => handleDeleteOrder(order.id)}
                              title="Delete Order"
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-brand-brown/40">
                          No orders matched your search or status query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Product Inventory */}
        {activeTab === "products" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gold/15 pb-4 gap-4">
              <h2 className="font-serif text-2xl font-bold">Product Catalog</h2>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Category filter */}
                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="pl-3 pr-8 py-2 bg-brand-cream border border-brand-gold/25 rounded-md text-xs text-brand-brown focus:outline-none cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>

                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-brown/40" />
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-brand-cream border border-brand-gold/25 rounded-md text-xs text-brand-brown focus:outline-none"
                  />
                </div>

                <button
                  onClick={openAddProduct}
                  className="px-4 py-2 bg-brand-brown hover:bg-brand-gold text-brand-cream text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              </div>
            </div>

            {/* Products Table — grouped by category */}
            <div className="bg-brand-cream border border-brand-gold/15 rounded-lg overflow-hidden luxury-shadow">
              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full border-collapse text-sm text-left">
                  <thead>
                    <tr className="bg-[#F5EBE6]/20 border-b border-brand-gold/10 text-xs font-bold uppercase tracking-wider text-brand-brown/60">
                      <th className="p-4">#</th>
                      <th className="p-4">Name / Telugu Name</th>
                      <th className="p-4">Weight</th>
                      <th className="p-4">INR Price</th>
                      <th className="p-4">KWD Price</th>
                      <th className="p-4">Banner</th>
                      <th className="p-4">Orders</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Featured</th>
                      <th className="p-4">Active</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-gold/5">
                    {(() => {
                      // Group products by category
                      const grouped: Record<string, typeof filteredProducts> = {};
                      for (const prod of filteredProducts) {
                        const catName = prod.category?.name || "Uncategorized";
                        if (!grouped[catName]) grouped[catName] = [];
                        grouped[catName].push(prod);
                      }
                      const rows: React.ReactNode[] = [];
                      for (const [catName, prods] of Object.entries(grouped)) {
                        // Category header row
                        rows.push(
                          <tr key={`cat-${catName}`} className="bg-brand-gold/10 border-t-2 border-brand-gold/30">
                            <td colSpan={10} className="px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-brand-brown">
                              📂 {catName} <span className="font-normal text-brand-brown/50 ml-2">({prods.length} products)</span>
                            </td>
                          </tr>
                        );
                        prods.forEach((prod, idx) => {
                          const orderCount = productOrderCounts[prod.name] || 0;
                          rows.push(
                            <tr key={prod.id} className="hover:bg-brand-beige/10">
                              <td className="p-4 font-mono text-xs font-bold text-brand-gold">
                                #{idx + 1}
                              </td>
                              <td className="p-4">
                                <p className="font-bold">{prod.name}</p>
                                {prod.teluguName && <p className="text-xs text-brand-brown/60 italic">({prod.teluguName})</p>}
                              </td>
                              <td className="p-4 text-xs">{prod.packWeight} {prod.weightUnit}</td>
                              <td className="p-4 font-mono font-bold">
                                {prod.slashPriceINR && (
                                  <span className="text-gray-400 line-through text-[10px] mr-1">₹{prod.slashPriceINR}</span>
                                )}
                                ₹{prod.priceINR}
                              </td>
                              <td className="p-4 font-mono font-bold">KD {prod.priceKWD.toFixed(3)}</td>
                              <td className="p-4">
                                {prod.promoBanner && (
                                  <span className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded" style={{ backgroundColor: '#D62F3A' }}>
                                    {prod.promoBanner}
                                  </span>
                                )}
                                {!prod.promoBanner && <span className="text-xs text-brand-brown/40">—</span>}
                              </td>
                              <td className="p-4">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                  orderCount > 0 ? "bg-brand-green/10 text-brand-green" : "bg-brand-brown/5 text-brand-brown/40"
                                }`}>
                                  {orderCount > 0 ? `${orderCount} qty` : "—"}
                                </span>
                              </td>
                              <td className="p-4 font-mono text-xs">{prod.stock}</td>
                              <td className="p-4 text-xs font-bold">{prod.isFeatured ? "Yes ⭐" : "No"}</td>
                              <td className="p-4 text-xs font-bold">{prod.isActive ? "Yes" : "Hidden"}</td>
                              <td className="p-4 text-right space-x-2">
                                <button
                                  onClick={() => openEditProduct(prod)}
                                  className="p-1.5 hover:bg-brand-gold/25 rounded text-brand-brown cursor-pointer"
                                  title="Edit Product"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="p-1.5 hover:bg-red-50 rounded text-red-800 cursor-pointer"
                                  title="Delete Product"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        });
                      }
                      if (rows.length === 0) {
                        return (
                          <tr>
                            <td colSpan={10} className="p-8 text-center text-brand-brown/40">
                              No products found.
                            </td>
                          </tr>
                        );
                      }
                      return rows;
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Promo Codes */}
        {activeTab === "promocodes" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gold/15 pb-4 gap-4">
              <h2 className="font-serif text-2xl font-bold">Promo Codes</h2>
              <button
                onClick={openAddPromo}
                className="px-4 py-2 bg-brand-brown hover:bg-brand-gold text-brand-cream text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Plus className="h-4 w-4" /> Create Promo
              </button>
            </div>

            <div className="bg-white border border-brand-gold/20 rounded shadow-sm overflow-hidden mt-4">
              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full border-collapse text-sm text-left">
                  <thead>
                    <tr className="bg-[#F5EBE6]/20 border-b border-brand-gold/10 text-xs font-bold uppercase tracking-wider text-brand-brown/60">
                      <th className="p-4">Code</th>
                      <th className="p-4">Discount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Usage</th>
                      <th className="p-4">Conditions</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-gold/5">
                    {promocodes.map((promo) => (
                      <tr key={promo.id} className="hover:bg-brand-beige/10">
                        <td className="p-4 font-mono text-xs font-bold text-brand-gold uppercase">
                          {promo.code}
                        </td>
                        <td className="p-4 font-mono font-bold text-brand-green">
                          {promo.discountType === "PERCENTAGE" ? `${promo.discountValue}% OFF` : `₹${promo.discountValue} OFF`}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${promo.isActive ? "bg-brand-green/10 text-brand-green" : "bg-red-800/10 text-red-800"}`}>
                            {promo.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-xs">
                          {promo.usageCount} {promo.usageLimit ? `/ ${promo.usageLimit}` : "(No Limit)"}
                        </td>
                        <td className="p-4 text-xs">
                          {promo.minOrderValueINR > 0 ? `Min: ₹${promo.minOrderValueINR}` : "No Min."}
                        {promo.maxDiscountINR ? ` | Max Cap: ₹${promo.maxDiscountINR}` : ""}
                        {promo.expiresAt ? ` | Exp: ${new Date(promo.expiresAt).toLocaleDateString()}` : ""}
                      </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => openEditPromo(promo)}
                            className="p-1.5 hover:bg-brand-gold/25 rounded text-brand-brown cursor-pointer"
                            title="Edit Promo"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePromo(promo.id)}
                            className="p-1.5 hover:bg-red-50 rounded text-red-800 cursor-pointer"
                            title="Delete Promo"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                    </tr>
                  ))}
                  {promocodes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-brand-brown/60 text-sm italic">
                        No promo codes found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Categories Image Manager */}
        {activeTab === "categories" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gold/15 pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold">Category Manager</h2>
                <p className="text-xs text-brand-brown/60 mt-1">Add, rename, or update images for each category. Changes appear on the homepage and shop page.</p>
              </div>
              <div className="flex items-center gap-2 mt-3 sm:mt-0">
                <button
                  onClick={() => { setAddCategoryForm({ name: "", slug: "", imageUrl: "" }); setShowAddCategoryModal(true); }}
                  className="px-4 py-2 bg-brand-green hover:bg-[#153017] text-brand-cream text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Category
                </button>
                <button
                  onClick={async () => {
                    if (!confirm("Reset all categories to default images? This will remove all custom uploaded images.")) return;
                    setUploadingCategoryId("all");
                    try {
                      await Promise.all(
                        categories.map((cat) =>
                          fetch("/api/admin/categories", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: cat.id, imageUrl: null }),
                          })
                        )
                      );
                      setCategories((prev) => prev.map((c) => ({ ...c, imageUrl: null })));
                      addToast("All categories reset to default images", "success");
                    } catch {
                      addToast("Failed to reset categories", "error");
                    } finally {
                      setUploadingCategoryId(null);
                    }
                  }}
                  className="px-4 py-2 border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Images
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categories.map((cat) => {
                const LOCAL_IMAGES: Record<string, string> = {
                  honey: "/images/categories/honey.png",
                  "dry-fruits": "/images/categories/dry-fruits.png",
                  dates: "/images/categories/dates.png",
                  spices: "/images/categories/spices.png",
                  chocolates: "/images/categories/chocolates.png",
                  "imported-foods": "/images/categories/imported-foods.png",
                  "perfumes-saffron": "/images/categories/perfumes-saffron.png",
                };
                const isUploading = uploadingCategoryId === cat.id;
                const isCustom = !!cat.imageUrl && !(cat.imageUrl.startsWith("/images/categories/") && cat.imageUrl.endsWith(".jpg"));
                const previewSrc = isCustom && cat.imageUrl ? cat.imageUrl : (LOCAL_IMAGES[cat.slug] || null);
                return (
                  <div key={cat.id} className="bg-brand-cream border border-brand-gold/20 rounded-xl overflow-hidden luxury-shadow flex flex-col">
                    {/* Image preview */}
                    <div className="relative w-full aspect-square bg-white border-b border-brand-gold/10">
                      {previewSrc ? (
                        <>
                          <img
                            src={previewSrc}
                            alt={cat.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.dataset.fallback) {
                                target.dataset.fallback = "true";
                                const local = LOCAL_IMAGES[cat.slug];
                                if (local) {
                                  target.src = local;
                                } else {
                                  target.style.display = "none";
                                }
                              }
                            }}
                          />
                          <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors" />
                          <span className={`absolute top-2 left-2 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${isCustom ? "bg-brand-green/90 text-white" : "bg-brand-brown/60 text-white"}`}>
                            {isCustom ? "Custom" : "Default"}
                          </span>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-brand-brown/30 gap-2">
                          <Upload className="h-8 w-8" />
                          <span className="text-xs font-semibold uppercase">No Image Set</span>
                        </div>
                      )}
                      {isUploading && (
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                          <Loader2 className="h-8 w-8 animate-spin text-brand-gold" />
                        </div>
                      )}
                    </div>

                    {/* Info & Upload */}
                    <div className="p-4 flex flex-col gap-3 flex-grow">
                      <div>
                        {editingCategoryId === cat.id ? (
                          <div className="flex gap-1.5 items-center">
                            <input
                              autoFocus
                              className="flex-1 px-2 py-1 border border-brand-gold/40 rounded text-sm font-bold focus:outline-none focus:border-brand-gold"
                              value={editingCategoryName}
                              onChange={(e) => setEditingCategoryName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveCategoryName(cat.id);
                                if (e.key === "Escape") setEditingCategoryId(null);
                              }}
                            />
                            <button onClick={() => handleSaveCategoryName(cat.id)} className="p-1.5 bg-brand-green hover:bg-[#153017] text-white rounded cursor-pointer" title="Save"><Save className="h-3.5 w-3.5" /></button>
                            <button onClick={() => setEditingCategoryId(null)} className="p-1.5 border border-brand-gold/30 text-brand-brown rounded cursor-pointer" title="Cancel"><X className="h-3.5 w-3.5" /></button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-sm text-brand-brown flex-1">{cat.name}</p>
                            <button
                              onClick={() => { setEditingCategoryId(cat.id); setEditingCategoryName(cat.name); }}
                              className="p-1 hover:bg-brand-gold/20 rounded transition-colors cursor-pointer"
                              title="Rename category"
                            >
                              <Edit2 className="h-3.5 w-3.5 text-brand-brown/50" />
                            </button>
                          </div>
                        )}
                        <p className="text-[10px] text-brand-brown/50 font-mono">{cat.slug}</p>
                      </div>

                      <label className={`relative w-full py-2.5 flex items-center justify-center gap-2 rounded-lg border-2 border-dashed transition-all text-xs font-bold uppercase tracking-wider cursor-pointer ${
                        isUploading
                          ? "border-brand-gold/30 text-brand-brown/30 cursor-not-allowed"
                          : "border-brand-gold/40 text-brand-brown hover:border-brand-gold hover:bg-brand-gold/5"
                      }`}>
                        <Upload className="h-3.5 w-3.5" />
                        {isCustom ? "Replace Image" : "Upload Custom Image"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isUploading}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadingCategoryId(cat.id);
                            try {
                              const formData = new FormData();
                              formData.append("file", file);
                              const uploadRes = await fetch("/api/admin/upload", { method: "POST", body: formData });
                              const uploadData = await uploadRes.json();
                              if (!uploadRes.ok) { addToast(uploadData.error || "Upload failed", "error"); return; }

                              const updateRes = await fetch("/api/admin/categories", {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: cat.id, imageUrl: uploadData.imageUrl }),
                              });
                              const updateData = await updateRes.json();
                              if (updateRes.ok) {
                                addToast(`${cat.name} image updated!`, "success");
                                setCategories((prev) => prev.map((c) => c.id === cat.id ? { ...c, imageUrl: uploadData.imageUrl } : c));
                              } else {
                                addToast(updateData.error || "Failed to update category", "error");
                              }
                            } catch (err) {
                              addToast("Network error during upload", "error");
                            } finally {
                              setUploadingCategoryId(null);
                              e.target.value = "";
                            }
                          }}
                        />
                      </label>

                      {cat.imageUrl && (
                        <button
                          onClick={async () => {
                            if (!confirm(`Remove image for "${cat.name}"?`)) return;
                            setUploadingCategoryId(cat.id);
                            try {
                              const res = await fetch("/api/admin/categories", {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: cat.id, imageUrl: null }),
                              });
                              if (res.ok) {
                                addToast(`${cat.name} image removed`, "success");
                                setCategories((prev) => prev.map((c) => c.id === cat.id ? { ...c, imageUrl: null } : c));
                              } else {
                                addToast("Failed to remove image", "error");
                              }
                            } catch { addToast("Network error", "error"); }
                            finally { setUploadingCategoryId(null); }
                          }}
                          className="w-full py-2 text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-50 rounded-lg border border-red-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 inline mr-1" /> Remove Image
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Settings & Rates */}
        {activeTab === "settings" && (
          <div className="space-y-8">
            <h2 className="font-serif text-2xl font-bold border-b border-brand-gold/15 pb-4">Global Shop Settings</h2>

            {/* ── Kuwait Banner Editor ── */}
            <div className="bg-brand-cream border border-brand-gold/15 rounded-xl p-6 luxury-shadow space-y-6">
              <div className="flex items-center justify-between border-b border-brand-gold/10 pb-3">
                <div>
                  <h3 className="font-serif text-lg font-bold">Homepage Banner</h3>
                  <p className="text-xs text-brand-brown/60 mt-0.5">Edit the green &quot;Imported from Kuwait&quot; section on the homepage.</p>
                </div>
                <button
                  disabled={isSavingBanner}
                  onClick={async () => {
                    setIsSavingBanner(true);
                    try {
                      const res = await fetch("/api/admin/settings", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ key: "KUWAIT_BANNER", value: JSON.stringify(bannerContent) }),
                      });
                      if (res.ok) addToast("Banner saved!", "success");
                      else addToast("Failed to save banner", "error");
                    } catch { addToast("Network error", "error"); }
                    finally { setIsSavingBanner(false); }
                  }}
                  className="px-5 py-2 bg-brand-brown hover:bg-brand-gold text-brand-cream text-xs font-bold uppercase tracking-wider rounded-lg transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  {isSavingBanner ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Save Banner
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Title 1 */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Heading Line 1</label>
                  <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                    value={bannerContent.title1}
                    onChange={(e) => setBannerContent((p) => ({ ...p, title1: e.target.value }))}
                  />
                </div>
                {/* Title 2 */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Heading Line 2</label>
                  <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                    value={bannerContent.title2}
                    onChange={(e) => setBannerContent((p) => ({ ...p, title2: e.target.value }))}
                  />
                </div>
                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Description</label>
                  <textarea rows={3} className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold resize-none"
                    value={bannerContent.description}
                    onChange={(e) => setBannerContent((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
                {/* Stat 1 */}
                <div className="flex gap-3">
                  <div className="w-24 shrink-0">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Stat 1 Value</label>
                    <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                      value={bannerContent.stat1Val}
                      onChange={(e) => setBannerContent((p) => ({ ...p, stat1Val: e.target.value }))}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Stat 1 Label</label>
                    <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                      value={bannerContent.stat1Label}
                      onChange={(e) => setBannerContent((p) => ({ ...p, stat1Label: e.target.value }))}
                    />
                  </div>
                </div>
                {/* Stat 2 */}
                <div className="flex gap-3">
                  <div className="w-24 shrink-0">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Stat 2 Value</label>
                    <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                      value={bannerContent.stat2Val}
                      onChange={(e) => setBannerContent((p) => ({ ...p, stat2Val: e.target.value }))}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Stat 2 Label</label>
                    <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                      value={bannerContent.stat2Label}
                      onChange={(e) => setBannerContent((p) => ({ ...p, stat2Label: e.target.value }))}
                    />
                  </div>
                </div>
                {/* Stat 3 */}
                <div className="flex gap-3">
                  <div className="w-24 shrink-0">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Stat 3 Value</label>
                    <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                      value={bannerContent.stat3Val}
                      onChange={(e) => setBannerContent((p) => ({ ...p, stat3Val: e.target.value }))}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Stat 3 Label</label>
                    <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                      value={bannerContent.stat3Label}
                      onChange={(e) => setBannerContent((p) => ({ ...p, stat3Label: e.target.value }))}
                    />
                  </div>
                </div>
                {/* WhatsApp */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">WhatsApp Number (no + or spaces)</label>
                  <input className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold font-mono"
                    value={bannerContent.whatsapp}
                    onChange={(e) => setBannerContent((p) => ({ ...p, whatsapp: e.target.value }))}
                    placeholder="916300859856"
                  />
                </div>
                {/* Banner Image */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1.5">Banner Image</label>
                  <div className="flex gap-2">
                    <input className="flex-1 px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold font-mono"
                      value={bannerContent.imageUrl}
                      onChange={(e) => setBannerContent((p) => ({ ...p, imageUrl: e.target.value }))}
                      placeholder="/images/... or https://..."
                    />
                    <label className="px-3 py-2.5 border-2 border-dashed border-brand-gold/40 rounded-lg text-xs font-bold text-brand-brown hover:border-brand-gold cursor-pointer flex items-center gap-1 whitespace-nowrap">
                      <Upload className="h-3.5 w-3.5" /> Upload
                      <input type="file" accept="image/*" className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIsSavingBanner(true);
                          try {
                            const fd = new FormData();
                            fd.append("file", file);
                            const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
                            const upData = await up.json();
                            if (up.ok) setBannerContent((p) => ({ ...p, imageUrl: upData.imageUrl }));
                            else addToast(upData.error || "Upload failed", "error");
                          } catch { addToast("Upload error", "error"); }
                          finally { setIsSavingBanner(false); e.target.value = ""; }
                        }}
                      />
                    </label>
                  </div>
                  {bannerContent.imageUrl && (
                    <img src={bannerContent.imageUrl} alt="preview" className="mt-2 h-20 w-full object-cover rounded-lg border border-brand-gold/20" />
                  )}
                </div>

                {/* Catalog / Brochure PDF Download */}
                <div className="pt-4 border-t border-brand-gold/15">
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-1">
                    Downloadable PDF Catalog / Brochure
                  </label>
                  <p className="text-[11px] text-brand-brown/60 mb-3">
                    Upload a PDF product catalog or price list. A &quot;Download PDF&quot; button will automatically appear next to the WhatsApp button on the homepage banner.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-brown/50 mb-1">Button Label</label>
                      <input
                        className="w-full px-3 py-2 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                        value={bannerContent.pdfButtonText || ""}
                        onChange={(e) => setBannerContent((p) => ({ ...p, pdfButtonText: e.target.value }))}
                        placeholder="Download Catalog (PDF)"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-brown/50 mb-1">PDF File URL</label>
                      <div className="flex gap-2">
                        <input
                          className="flex-1 px-3 py-2 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold font-mono"
                          value={bannerContent.pdfUrl || ""}
                          onChange={(e) => setBannerContent((p) => ({ ...p, pdfUrl: e.target.value }))}
                          placeholder="https://... or upload PDF"
                        />
                        <label className="px-3 py-2 border-2 border-dashed border-brand-gold/40 rounded-lg text-xs font-bold text-brand-brown hover:border-brand-gold cursor-pointer flex items-center gap-1 whitespace-nowrap">
                          {isSavingBanner ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload PDF
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setIsSavingBanner(true);
                              try {
                                const fd = new FormData();
                                fd.append("file", file);
                                const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
                                const upData = await up.json();
                                const fileUrl = upData.fileUrl || upData.url || upData.imageUrl;
                                if (up.ok && fileUrl) {
                                  setBannerContent((p) => ({
                                    ...p,
                                    pdfUrl: fileUrl,
                                    pdfButtonText: p.pdfButtonText || "Download Catalog (PDF)",
                                  }));
                                  addToast("PDF uploaded successfully!", "success");
                                } else {
                                  addToast(upData.error || "PDF upload failed", "error");
                                }
                              } catch {
                                addToast("PDF upload error", "error");
                              } finally {
                                setIsSavingBanner(false);
                                e.target.value = "";
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {bannerContent.pdfUrl && (
                    <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
                      <div className="flex items-center gap-2 text-emerald-900 truncate mr-2">
                        <FileText className="h-4 w-4 text-emerald-700 shrink-0" />
                        <span className="font-semibold truncate">{bannerContent.pdfUrl}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={bannerContent.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-700 hover:text-emerald-900 font-bold underline flex items-center gap-1"
                        >
                          <Download className="h-3.5 w-3.5" /> Preview / Download
                        </a>
                        <button
                          type="button"
                          onClick={() => setBannerContent((p) => ({ ...p, pdfUrl: "" }))}
                          className="text-red-500 hover:text-red-700 font-bold ml-2 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Hero Images Manager ── */}
            <div className="bg-brand-cream border border-brand-gold/15 rounded-xl p-6 luxury-shadow space-y-5">
              <div className="flex items-center justify-between border-b border-brand-gold/10 pb-3">
                <div>
                  <h3 className="font-serif text-lg font-bold">Hero Section Background Images</h3>
                  <p className="text-xs text-brand-brown/60 mt-0.5">Change the 3 rotating background images on the homepage hero slider. Leave empty to keep the default.</p>
                </div>
                <button
                  disabled={isSavingHeroImages}
                  onClick={handleSaveHeroImages}
                  className="px-5 py-2 bg-brand-brown hover:bg-brand-gold text-brand-cream text-xs font-bold uppercase tracking-wider rounded-lg transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  {isSavingHeroImages ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Save Hero Images
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {(["slide0", "slide1", "slide2"] as const).map((key, idx) => {
                  const defaults = ["/images/hero/dates-saffron.png", "/images/hero/spices.png", "/images/hero/honey.png"];
                  const labels = ["Slide 1 — Dates & Saffron", "Slide 2 — Spices", "Slide 3 — Honey"];
                  const currentSrc = heroImages[key] || defaults[idx];
                  const isUploadingThisSlide = isUploadingHeroSlide === idx;
                  return (
                    <div key={key} className="space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-brown/70">{labels[idx]}</p>
                      <div className="relative w-full aspect-video bg-white border-2 border-dashed border-brand-gold/30 rounded-lg overflow-hidden">
                        <img src={currentSrc} alt={labels[idx]} className="w-full h-full object-cover" />
                        {isUploadingThisSlide && (
                          <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-brand-gold" />
                          </div>
                        )}
                        {heroImages[key] && (
                          <button
                            onClick={() => setHeroImages((prev) => ({ ...prev, [key]: "" }))}
                            className="absolute top-1.5 right-1.5 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition-colors cursor-pointer"
                            title="Reset to default"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <label className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-brand-gold/40 text-xs font-bold uppercase tracking-wider text-brand-brown hover:border-brand-gold hover:bg-brand-gold/5 rounded-lg cursor-pointer transition-all relative">
                        <Upload className="h-3.5 w-3.5" /> Upload New Image
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isUploadingThisSlide}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleHeroSlideUpload(idx, file);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── existing grid (currency + promo banner) ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Currency configuration card */}

              <div className="bg-brand-cream border border-brand-gold/15 p-6 rounded-lg luxury-shadow space-y-6">
                <h3 className="font-serif text-lg font-bold pb-2 border-b border-brand-gold/10">
                  Manual Currency Rates
                </h3>
                <p className="text-xs text-brand-brown opacity-80 leading-relaxed">
                  Enter the exchange rate of KWD against INR manually. All approximate prices shown on cards and invoice conversions will immediately adapt.
                </p>

                <form onSubmit={handleUpdateRate} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-brown opacity-80 uppercase tracking-wider mb-2">1 Kuwait Dinar (KWD) =</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={kwdRate}
                        onChange={(e) => setKwdRate(parseFloat(e.target.value) || 0)}
                        className="w-full pr-12 pl-4 py-2.5 bg-brand-cream border border-brand-gold/25 rounded-md text-sm focus:outline-none focus:border-brand-gold"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-xs">INR (₹)</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3 bg-brand-brown hover:bg-brand-gold text-brand-cream font-bold tracking-wide rounded-md transition-colors text-xs uppercase cursor-pointer ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? "Saving..." : "Save Currency Configuration"}
                  </button>
                </form>
              </div>

              {/* Promo Banner configuration card */}
              <div className="bg-brand-cream border border-brand-gold/15 p-6 rounded-lg luxury-shadow space-y-6">
                <h3 className="font-serif text-lg font-bold pb-2 border-b border-brand-gold/10">
                  Promo Banner (Announcement Bar)
                </h3>
                <p className="text-xs text-brand-brown opacity-80 leading-relaxed">
                  Update the scrolling text at the top of the homepage. Leave empty to hide.
                </p>

                <form onSubmit={handleUpdatePromoBanner} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-brown opacity-80 uppercase tracking-wider mb-2">Banner Text</label>
                    <textarea
                      rows={3}
                      value={promoBannerSetting}
                      onChange={(e) => setPromoBannerSetting(e.target.value)}
                      className="w-full px-4 py-2.5 bg-brand-cream border border-brand-gold/25 rounded-md text-sm focus:outline-none focus:border-brand-gold resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3 bg-brand-brown hover:bg-brand-gold text-brand-cream font-bold tracking-wide rounded-md transition-colors text-xs uppercase cursor-pointer ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? "Saving..." : "Save Promo Banner"}
                  </button>
                </form>
              </div>

              {/* Festival Popup Configuration */}
              <div className="bg-brand-cream border border-brand-gold/15 p-6 rounded-lg luxury-shadow space-y-6 md:col-span-2">
                <h3 className="font-serif text-lg font-bold pb-2 border-b border-brand-gold/10 flex items-center justify-between">
                  <span>Festival / Offer Popup Banner</span>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={festivalPopup.isActive}
                      onChange={(e) => setFestivalPopup({ ...festivalPopup, isActive: e.target.checked })}
                      className="w-4 h-4 accent-brand-green cursor-pointer"
                    />
                    <span className="font-bold text-brand-brown">Enable Popup</span>
                  </label>
                </h3>
                <p className="text-xs text-brand-brown opacity-80 leading-relaxed max-w-xl">
                  Upload an image poster (e.g. Diwali Sale). When enabled, this poster will show as a centered modal popup on the storefront. Users can click the image to go to the optional link.
                </p>

                <form onSubmit={handleUpdateFestivalPopup} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  
                  {/* Left: Image Upload */}
                  <div className="space-y-4">
                    <label className="block text-xs font-bold text-brand-brown opacity-80 uppercase tracking-wider">Popup Image Poster</label>
                    {festivalPopup.imageUrl ? (
                      <div className="relative group w-full aspect-[4/5] sm:aspect-square md:aspect-[3/4] max-w-sm border-2 border-dashed border-brand-gold rounded-lg overflow-hidden bg-white">
                        <img src={festivalPopup.imageUrl} alt="Festival Popup" className="w-full h-full object-contain" />
                        <button
                          type="button"
                          onClick={() => setFestivalPopup({ ...festivalPopup, imageUrl: "" })}
                          className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-full max-w-sm aspect-[4/5] sm:aspect-square md:aspect-[3/4] border-2 border-dashed border-brand-brown/30 hover:border-brand-gold rounded-lg flex flex-col items-center justify-center bg-white transition-colors relative cursor-pointer">
                        {isUploadingPopup ? (
                          <div className="flex flex-col items-center gap-2 text-brand-gold">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span className="text-xs font-bold uppercase">Uploading...</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-brand-brown/50 pointer-events-none">
                            <Upload className="h-8 w-8" />
                            <span className="text-xs font-bold uppercase">Click to Upload Poster</span>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFestivalImageUpload}
                          disabled={isUploadingPopup}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                      </div>
                    )}
                  </div>

                  {/* Right: Settings */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-brand-brown opacity-80 uppercase tracking-wider mb-2">Target Link URL (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. /shop or https://..."
                        value={festivalPopup.linkUrl}
                        onChange={(e) => setFestivalPopup({ ...festivalPopup, linkUrl: e.target.value })}
                        className="w-full px-4 py-2.5 bg-brand-cream border border-brand-gold/25 rounded-md text-sm focus:outline-none focus:border-brand-gold"
                      />
                      <p className="text-[10px] text-brand-brown/60 mt-1">If provided, clicking the poster or the &quot;Shop Now&quot; button will take the user here.</p>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-3 bg-brand-brown hover:bg-brand-gold text-brand-cream font-bold tracking-wide rounded-md transition-colors text-xs uppercase cursor-pointer mt-4 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {isSubmitting ? "Saving..." : "Save Popup Settings"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Add Category Modal */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-brown/40 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setShowAddCategoryModal(false)} />
          <div className="relative bg-brand-cream border border-brand-gold/20 rounded-xl max-w-md w-full p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowAddCategoryModal(false)}
              className="absolute top-4 right-4 p-1.5 bg-brand-cream border border-brand-gold/10 hover:bg-brand-gold rounded-full text-brand-brown transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-serif text-xl font-bold mb-5">Add New Category</h3>
            <form onSubmit={handleAddCategory} className="space-y-4">
              {/* Category Image Upload */}
              <div>
                <label className="block text-xs font-bold text-brand-brown/70 uppercase tracking-wider mb-1.5">Category Image (Optional)</label>
                <div className="relative w-full aspect-video bg-white border-2 border-dashed border-brand-gold/30 rounded-lg overflow-hidden mb-2">
                  {addCategoryForm.imageUrl ? (
                    <>
                      <img src={addCategoryForm.imageUrl} alt="preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setAddCategoryForm((p) => ({ ...p, imageUrl: "" }))}
                        className="absolute top-1.5 right-1.5 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition-colors cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </>
                  ) : uploadingCategoryId === "__new__" ? (
                    <div className="w-full h-full flex items-center justify-center text-brand-gold">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-brand-brown/30 gap-1.5 pointer-events-none">
                      <Upload className="h-6 w-6" />
                      <span className="text-xs font-bold uppercase">No image yet</span>
                    </div>
                  )}
                </div>
                <label className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-brand-gold/40 text-xs font-bold uppercase tracking-wider text-brand-brown hover:border-brand-gold hover:bg-brand-gold/5 rounded-lg cursor-pointer transition-all relative">
                  <Upload className="h-3.5 w-3.5" /> Upload Category Image
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingCategoryId === "__new__"}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingCategoryId("__new__");
                      try {
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                        const data = await res.json();
                        if (res.ok) setAddCategoryForm((p) => ({ ...p, imageUrl: data.imageUrl }));
                        else addToast(data.error || "Upload failed", "error");
                      } catch { addToast("Upload error", "error"); }
                      finally { setUploadingCategoryId(null); e.target.value = ""; }
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-brown/70 uppercase tracking-wider mb-1.5">Category Name *</label>
                <input
                  required
                  type="text"
                  value={addCategoryForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
                    setAddCategoryForm((p) => ({ ...p, name, slug }));
                  }}
                  placeholder="e.g. Nuts & Seeds"
                  className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-brown/70 uppercase tracking-wider mb-1.5">Slug (auto-generated)</label>
                <input
                  required
                  type="text"
                  value={addCategoryForm.slug}
                  onChange={(e) => setAddCategoryForm((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))}
                  placeholder="e.g. nuts-seeds"
                  className="w-full px-3 py-2.5 border border-brand-gold/25 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold font-mono"
                />
                <p className="text-[10px] text-brand-brown/50 mt-1">URL-friendly identifier. Must be unique.</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="flex-1 py-2.5 border border-brand-gold/30 text-brand-brown text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-brand-gold/10 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAddingCategory || uploadingCategoryId === "__new__"}
                  className="flex-1 py-2.5 bg-brand-green hover:bg-[#153017] text-brand-cream text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAddingCategory ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  {isAddingCategory ? "Creating..." : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Add/Edit Dialog Modal */}

      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-brown/40 backdrop-blur-sm overflow-y-auto">
          <div className="absolute inset-0" onClick={() => setShowProductModal(false)}></div>
          <div className="relative bg-brand-cream border border-brand-gold/20 rounded-xl max-w-2xl w-full p-6 md:p-8 shadow-2xl flex flex-col max-h-[90vh] z-10 animate-in fade-in zoom-in-95 duration-200">
            
            <button
              onClick={() => setShowProductModal(false)}
              className="absolute top-4 right-4 p-1.5 bg-brand-cream border border-brand-gold/10 hover:bg-brand-gold rounded-full text-brand-brown transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold mb-6">
              {modalMode === "add" ? "Add Product" : "Edit Product"}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-4 overflow-y-auto pr-2 flex-grow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="Premium Cashews"
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Telugu Name (Optional)</label>
                  <input
                    type="text"
                    value={prodForm.teluguName}
                    onChange={(e) => setProdForm({ ...prodForm, teluguName: e.target.value })}
                    placeholder="జీడిపప్పు"
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-brown/70 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  placeholder="Gourmet product description details"
                  className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Pack Weight *</label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={prodForm.packWeight}
                    onChange={(e) => setProdForm({ ...prodForm, packWeight: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Weight Unit *</label>
                  <select
                    value={prodForm.weightUnit}
                    onChange={(e) => setProdForm({ ...prodForm, weightUnit: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none cursor-pointer"
                  >
                    <option value="KG">KG</option>
                    <option value="Grams">Grams</option>
                    <option value="Pc">Pc</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Pack">Pack</option>
                    <option value="Box">Box</option>
                    <option value="ml">ml</option>
                    <option value="Grams/P">Grams/P</option>
                    <option value="KG/P">KG/P</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Price in INR (₹) *</label>
                  <input
                    type="number"
                    required
                    value={prodForm.priceINR}
                    onChange={(e) => {
                      const inr = e.target.value;
                      const kwd = inr && kwdRate ? (parseFloat(inr) / kwdRate).toFixed(3) : "";
                      // Only auto-sync if there's exactly 1 variant (single-size product)
                      // Multi-variant products (different sizes) keep their individual prices
                      if (prodForm.variants.length === 1) {
                        const updatedVariants = prodForm.variants.map((v) => ({
                          ...v,
                          priceINR: parseFloat(inr) || v.priceINR,
                          priceKWD: inr && kwdRate ? parseFloat((parseFloat(inr) / kwdRate).toFixed(3)) : v.priceKWD,
                        }));
                        setProdForm({ ...prodForm, priceINR: inr, priceKWD: kwd, variants: updatedVariants });
                      } else {
                        setProdForm({ ...prodForm, priceINR: inr, priceKWD: kwd });
                      }
                    }}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                  {prodForm.variants.length === 1 && (
                    <p className="text-[10px] text-green-600 mt-1">⚡ Auto-syncs to variant price</p>
                  )}
                  {prodForm.variants.length > 1 && (
                    <p className="text-[10px] text-amber-600 mt-1">⚠️ Multi-size product — update each variant price individually below</p>
                  )}
                </div>


                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">
                    Price in KWD (KD) *
                    <span className="ml-2 text-[10px] font-normal text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">⚡ auto from INR</span>
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={prodForm.priceKWD}
                    onChange={(e) => setProdForm({ ...prodForm, priceKWD: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Slash price + Promo Banner */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">
                    Slash / MRP Price (₹) <span className="text-brand-brown/40 font-normal">(optional, shows strikethrough)</span>
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="e.g. 900"
                    value={prodForm.slashPriceINR}
                    onChange={(e) => setProdForm({ ...prodForm, slashPriceINR: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                  {prodForm.slashPriceINR && prodForm.priceINR && parseFloat(prodForm.slashPriceINR) > parseFloat(prodForm.priceINR) && (
                    <p className="text-[10px] text-brand-green mt-1 font-bold">
                      ✓ {Math.round((1 - parseFloat(prodForm.priceINR) / parseFloat(prodForm.slashPriceINR)) * 100)}% discount will show
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">
                    Promo Banner <span className="text-brand-brown/40 font-normal">(optional badge on card)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BESTSELLER, NEW, OFFER"
                    value={prodForm.promoBanner}
                    onChange={(e) => setProdForm({ ...prodForm, promoBanner: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none uppercase"
                  />
                  {prodForm.promoBanner && (
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-[10px] text-white font-black px-2 py-0.5 rounded" style={{ backgroundColor: '#D62F3A' }}>
                        {prodForm.promoBanner}
                      </span>
                      <span className="text-[10px] text-brand-brown/40">preview</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Category *</label>
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1">Sort Position (e.g. 1 = Top)</label>
                  <input
                    type="number"
                    min="0"
                    value={prodForm.sortOrder}
                    onChange={(e) => setProdForm({ ...prodForm, sortOrder: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-cream border border-brand-gold/20 rounded-md text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Product Variants Editor */}
              <div className="border border-brand-gold/15 p-4 rounded-lg bg-[#FAF8F5]/30 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-brand-gold/15">
                  <label className="block text-xs font-black uppercase tracking-wider text-brand-brown/80">
                    Product Variants (Optional pack/pouch sizes)
                  </label>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="px-2.5 py-1 bg-brand-gold text-brand-cream text-[10px] font-black uppercase rounded hover:bg-brand-brown transition-colors cursor-pointer"
                  >
                    + Add Size
                  </button>
                </div>

                {prodForm.variants.length === 0 ? (
                  <p className="text-[10px] text-brand-brown/40 font-semibold uppercase tracking-wider py-2">
                    No custom pack sizes added. Product will use the base weight and prices above.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {prodForm.variants.map((v, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end border border-brand-gold/10 p-2.5 rounded bg-white relative">
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="absolute -top-1.5 -right-1.5 p-0.5 bg-red-800 text-white rounded-full hover:bg-red-950 transition-colors shadow-md cursor-pointer"
                          title="Remove variant"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                        
                        <div>
                          <label className="block text-[9px] font-black text-brand-brown/50 uppercase mb-0.5">Weight</label>
                          <input
                            type="number"
                            step="any"
                            required
                            value={v.packWeight}
                            onChange={(e) => updateVariantRow(idx, "packWeight", parseFloat(e.target.value) || 0)}
                            className="w-full px-2 py-1 bg-brand-cream border border-brand-gold/20 rounded text-xs focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-black text-brand-brown/50 uppercase mb-0.5">Unit</label>
                          <select
                            value={v.weightUnit}
                            onChange={(e) => updateVariantRow(idx, "weightUnit", e.target.value)}
                            className="w-full px-2 py-1 bg-brand-cream border border-brand-gold/20 rounded text-xs focus:outline-none cursor-pointer font-bold"
                          >
                            <option value="KG">KG</option>
                            <option value="Grams">Grams</option>
                            <option value="Pc">Pc</option>
                            <option value="Pcs">Pcs</option>
                            <option value="Pack">Pack</option>
                            <option value="Box">Box</option>
                            <option value="ml">ml</option>
                            <option value="Grams/P">Grams/P</option>
                            <option value="KG/P">KG/P</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-black text-brand-brown/50 uppercase mb-0.5">Price INR (₹)</label>
                          <input
                            type="number"
                            required
                            value={v.priceINR}
                            onChange={(e) => {
                              const inr = parseFloat(e.target.value) || 0;
                              const kwd = kwdRate ? parseFloat((inr / kwdRate).toFixed(3)) : 0;
                              setProdForm((prev) => {
                                const newVariants = [...prev.variants];
                                newVariants[idx] = { ...newVariants[idx], priceINR: inr, priceKWD: kwd };
                                return { ...prev, variants: newVariants };
                              });
                            }}
                            className="w-full px-2 py-1 bg-brand-cream border border-brand-gold/20 rounded text-xs focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-black text-brand-brown/50 uppercase mb-0.5">Price KWD (KD) ⚡</label>
                          <input
                            type="number"
                            step="0.001"
                            required
                            value={v.priceKWD}
                            onChange={(e) => updateVariantRow(idx, "priceKWD", parseFloat(e.target.value) || 0)}
                            className="w-full px-2 py-1 bg-brand-cream border border-brand-gold/20 rounded text-xs focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-black text-brand-brown/50 uppercase mb-0.5">Stock</label>
                          <input
                            type="number"
                            required
                            value={v.stock}
                            onChange={(e) => updateVariantRow(idx, "stock", parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 bg-brand-cream border border-brand-gold/20 rounded text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-brand-gold/15 p-4 rounded-lg bg-[#FAF8F5]/30 space-y-3">
                <label className="block text-xs font-bold text-brand-brown/70">Product Images (Min 1, Max 5) *</label>
                
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {prodForm.images.map((img, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-lg border border-brand-gold/15 overflow-hidden bg-brand-beige/10">
                      <Image
                        src={img}
                        alt={`Image ${idx + 1}`}
                        fill
                        sizes="100px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newImages = prodForm.images.filter((_, i) => i !== idx);
                          setProdForm({
                            ...prodForm,
                            images: newImages,
                            imageUrl: newImages[0] || "",
                          });
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-800 text-white rounded-full hover:bg-red-950 transition-colors shadow-md cursor-pointer"
                        title="Remove image"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <span className="absolute bottom-1 left-1 px-1 py-0.5 bg-black/60 text-white text-[8px] font-black tracking-wider uppercase rounded">
                        {idx === 0 ? "Cover" : `#${idx + 1}`}
                      </span>
                    </div>
                  ))}

                  {prodForm.images.length < 5 && (
                    <label className={`border-2 border-dashed border-brand-gold/25 hover:border-brand-gold rounded-lg flex flex-col items-center justify-center aspect-square cursor-pointer transition-colors text-brand-brown/50 hover:bg-[#FAF8F5]/50 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      <Plus className="h-5 w-5 mb-1" />
                      <span className="text-[9px] font-bold">{isUploading ? "Uploading..." : "Add Image"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {prodForm.images.length < 5 && (
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      id="newImageUrl"
                      placeholder="Or paste external image URL..."
                      className="w-full px-3 py-1.5 bg-brand-cream border border-brand-gold/20 rounded-md text-xs focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const val = (e.target as HTMLInputElement).value.trim();
                          if (val) {
                            if (prodForm.images.length >= 5) {
                              addToast("Maximum of 5 images allowed.", "error");
                              return;
                            }
                            const newImages = [...prodForm.images, val];
                            setProdForm({ ...prodForm, images: newImages, imageUrl: newImages[0] });
                            (e.target as HTMLInputElement).value = "";
                            addToast("Image URL added.", "success");
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById("newImageUrl") as HTMLInputElement;
                        const val = input?.value.trim();
                        if (val) {
                          if (prodForm.images.length >= 5) {
                            addToast("Maximum of 5 images allowed.", "error");
                            return;
                          }
                          const newImages = [...prodForm.images, val];
                          setProdForm({ ...prodForm, images: newImages, imageUrl: newImages[0] });
                          input.value = "";
                          addToast("Image URL added.", "success");
                        }
                      }}
                      className="px-3 py-1.5 bg-brand-brown text-white text-xs font-bold rounded-md hover:bg-brand-gold transition-colors cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                    className="accent-brand-brown"
                  />
                  Featured Product
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={prodForm.isActive}
                    onChange={(e) => setProdForm({ ...prodForm, isActive: e.target.checked })}
                    className="accent-brand-brown"
                  />
                  Active (Visible in Store)
                </label>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-6 py-2.5 bg-brand-brown hover:bg-brand-gold text-brand-cream text-xs font-bold uppercase rounded cursor-pointer transition-colors shadow ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? "Saving..." : "Save Product"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-6 py-2.5 border border-brand-gold/25 hover:bg-brand-beige text-xs font-bold uppercase rounded cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Viewer Drawer Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-brown/40 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setSelectedOrder(null)}></div>
          <div id="invoice-print-area" className="relative bg-brand-cream border border-brand-gold/20 rounded-xl max-w-xl w-full p-6 md:p-8 shadow-2xl flex flex-col max-h-[85vh] z-10 animate-in fade-in zoom-in-95 duration-200">
            <style>{`
              @media print {
                body * {
                  visibility: hidden;
                }
                #invoice-print-area, #invoice-print-area * {
                  visibility: visible;
                }
                #invoice-print-area {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  max-height: none !important;
                  overflow: visible !important;
                  margin: 0;
                  padding: 20px;
                  box-shadow: none;
                  border: none;
                }
                .print-overflow-visible {
                  overflow: visible !important;
                  max-height: none !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            `}</style>
            <button
              onClick={() => setSelectedOrder(null)}
              className="no-print absolute top-4 right-4 p-1.5 bg-brand-cream border border-brand-gold/10 hover:bg-brand-gold rounded-full text-brand-brown transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-serif text-xl font-bold border-b border-brand-gold/10 pb-3 mb-4">
              Invoice Summary: #{selectedOrder.id.slice(-6).toUpperCase()}
            </h3>

            <div className="space-y-4 overflow-y-auto pr-1 text-sm flex-grow print-overflow-visible">
              <div className="grid grid-cols-2 gap-4 text-xs bg-brand-beige/25 p-3 rounded border border-brand-gold/10">
                <div>
                  <p className="text-[10px] text-brand-brown/50 uppercase font-bold">Delivery Status</p>
                  <p className="font-bold mt-0.5">{selectedOrder.orderStatus}</p>
                </div>
                <div>
                  <p className="text-[10px] text-brand-brown/50 uppercase font-bold">Payment Status</p>
                  <p className="font-bold mt-0.5">{selectedOrder.paymentStatus}</p>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <p><strong>Customer Name:</strong> {selectedOrder.customerName}</p>
                <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                <p><strong>Email:</strong> {selectedOrder.email || "N/A"}</p>
                <p><strong>Address:</strong> {selectedOrder.address}</p>
                <p><strong>Country:</strong> {selectedOrder.country}</p>
                {selectedOrder.razorpayOrderId && <p><strong>Razorpay Order ID:</strong> {selectedOrder.razorpayOrderId}</p>}
                {selectedOrder.razorpayPaymentId && <p><strong>Razorpay Payment ID:</strong> {selectedOrder.razorpayPaymentId}</p>}
                <p><strong>Date Placed:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>

              <div className="border-t border-brand-gold/10 pt-3 space-y-2">
                <div className="flex justify-between items-center">
                  <p className="font-bold text-xs text-brand-brown/55 uppercase tracking-wider">
                    Ordered Items ({selectedOrder.items.length} Categories / Items)
                  </p>
                  <span className="text-[11px] font-bold text-brand-brown/75 bg-brand-gold/20 border border-brand-gold/30 px-2.5 py-0.5 rounded-full">
                    {selectedOrder.items.length} Categories ({selectedOrder.items.reduce((acc, it) => acc + it.quantity, 0)} Total Packs)
                  </span>
                </div>
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs py-1 border-b border-brand-gold/5 last:border-b-0">
                    <span><strong className="text-brand-brown/70 mr-1.5">{idx + 1}.</strong> {item.quantity} x {item.name} ({item.packWeight} {item.weightUnit})</span>
                    <span className="font-mono font-semibold">₹{(item.priceINR * item.quantity).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-brand-gold/15 pt-3 space-y-1.5 font-bold">
                <div className="flex justify-between text-xs font-normal">
                  <span className="text-brand-brown/65">Categories / Items Count</span>
                  <span className="font-bold text-stone-900">{selectedOrder.items.length} Categories ({selectedOrder.items.reduce((acc, it) => acc + it.quantity, 0)} Packs)</span>
                </div>
                <div className="flex justify-between text-xs font-normal">
                  <span className="text-brand-brown/65">Subtotal</span>
                  <span>₹{selectedOrder.subtotalINR.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-xs font-normal">
                  <span className="text-brand-brown/65">Delivery & Pack Charge</span>
                  <span>₹{selectedOrder.deliveryCharge}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-brand-gold/10 pt-2 text-[#1E4620]">
                  <span>Total Amount Paid</span>
                  <span>₹{selectedOrder.totalINR.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-brand-gold/10 flex items-center justify-between gap-3 no-print">
              <button
                onClick={() => handleDeleteOrder(selectedOrder.id)}
                className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold uppercase rounded cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Order
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 border border-brand-brown text-brand-brown hover:bg-brand-brown/5 text-xs font-bold uppercase rounded cursor-pointer transition-colors shadow-sm"
                >
                  Print PDF
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-6 py-2 bg-brand-brown hover:bg-brand-gold text-brand-cream text-xs font-bold uppercase rounded cursor-pointer transition-colors shadow"
                >
                  Close Receipt
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* PROMO CODE MODAL */}
      {showPromoModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-brown/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-brand-cream border-[3px] border-brand-brown shadow-[8px_8px_0_0_var(--brand-gold)] w-full max-w-2xl rounded-none my-8">
            <div className="flex justify-between items-center p-6 border-b-[3px] border-brand-brown bg-brand-beige">
              <h2 className="text-xl font-heading font-black uppercase tracking-widest text-brand-brown">
                {promoModalMode === "add" ? "Create Promo Code" : "Edit Promo Code"}
              </h2>
              <button
                onClick={() => setShowPromoModal(false)}
                className="p-1 hover:bg-brand-brown/10 text-brand-brown transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handlePromoSubmit} className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Promo Code *</label>
                  <input
                    type="text"
                    required
                    value={promoForm.code}
                    onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. FESTIVE20"
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold uppercase text-brand-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Discount Type</label>
                  <select
                    value={promoForm.discountType}
                    onChange={(e) => setPromoForm({ ...promoForm, discountType: e.target.value })}
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold text-brand-brown"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT_INR">Flat Discount (₹)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Discount Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={promoForm.discountValue}
                    onChange={(e) => setPromoForm({ ...promoForm, discountValue: e.target.value })}
                    placeholder={promoForm.discountType === "PERCENTAGE" ? "e.g. 10 for 10%" : "e.g. 500 for ₹500"}
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold text-brand-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Min Order Value (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={promoForm.minOrderValueINR}
                    onChange={(e) => setPromoForm({ ...promoForm, minOrderValueINR: e.target.value })}
                    placeholder="e.g. 2000"
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold text-brand-brown"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Max Discount Cap (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={promoForm.maxDiscountINR}
                    onChange={(e) => setPromoForm({ ...promoForm, maxDiscountINR: e.target.value })}
                    placeholder="Optional (For Percentage)"
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold text-brand-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Usage Limit</label>
                  <input
                    type="number"
                    value={promoForm.usageLimit}
                    onChange={(e) => setPromoForm({ ...promoForm, usageLimit: e.target.value })}
                    placeholder="Total allowed uses (optional)"
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold text-brand-brown"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-brown/70 mb-1 uppercase tracking-widest">Expiry Date</label>
                  <input
                    type="date"
                    value={promoForm.expiresAt}
                    onChange={(e) => setPromoForm({ ...promoForm, expiresAt: e.target.value })}
                    className="w-full p-2.5 bg-white border-2 border-brand-brown rounded-none font-bold text-brand-brown"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={promoForm.isActive}
                      onChange={(e) => setPromoForm({ ...promoForm, isActive: e.target.checked })}
                      className="w-5 h-5 accent-brand-green bg-white border-2 border-brand-brown"
                    />
                    <span className="text-sm font-bold uppercase tracking-widest text-brand-brown group-hover:text-brand-green transition-colors">
                      Is Active
                    </span>
                  </label>
                </div>
              </div>
              <div className="pt-4 border-t-[3px] border-brand-brown flex gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex-1 bg-brand-brown hover:bg-brand-green text-brand-cream py-3 border-2 border-brand-brown font-display uppercase font-bold tracking-widest transition-colors flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <CheckCircle className="h-4 w-4" /> 
                  {isSubmitting ? "Saving..." : (promoModalMode === "add" ? "Create Promo" : "Save Changes")}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPromoModal(false)}
                  className="flex-1 bg-transparent hover:bg-brand-brown/10 text-brand-brown py-3 border-2 border-brand-brown font-display uppercase font-bold tracking-widest transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
