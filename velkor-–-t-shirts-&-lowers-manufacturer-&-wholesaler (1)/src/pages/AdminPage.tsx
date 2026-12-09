import {
  Check,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Film,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import {
  FABRIC_TYPES,
  PRODUCT_COLORS,
  PRODUCT_SIZES,
  PRODUCT_TYPES,
  type Enquiry,
  type EnquiryStatus,
  type FabricType,
  type PageContent,
  type Product,
  type ProductSize,
  type ProductType,
  type SiteSettings,
} from '../types';
import { buildWhatsAppLink, safeImageSrc } from '../utils/whatsapp';

interface AdminPageProps {
  products: Product[];
  settings: SiteSettings;
  onRefreshStore: () => Promise<void>;
}

type AdminTab = 'products' | 'pages' | 'banner' | 'enquiries' | 'settings';
type PageEditorSection = 'home' | 'about' | 'wholesale' | 'contact' | 'fabrics' | 'policies';

interface ProductFormState {
  id?: number;
  name: string;
  productType: ProductType;
  fabricType: FabricType;
  price: string;
  description: string;
  colors: string[];
  sizes: ProductSize[];
  images: string[];
  videoUrl: string;
  inStock: boolean;
  featured: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  productType: 'T-Shirts',
  fabricType: 'NS Terry',
  price: '269',
  description: '',
  colors: ['Black', 'Navy Blue'],
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  images: ['/src/assets/images/tshirt_ns_terry_black_1796622987939.jpg'],
  videoUrl: '',
  inStock: true,
  featured: false,
};

function generateHardPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const nums = '23456789';
  const syms = '@#$%&*!';
  const all = upper + lower + nums + syms;
  const arr = new Uint32Array(length);
  window.crypto.getRandomValues(arr);
  const chars = [
    upper[arr[0] % upper.length],
    lower[arr[1] % lower.length],
    nums[arr[2] % nums.length],
    syms[arr[3] % syms.length],
  ];
  for (let i = 4; i < length; i++) {
    chars.push(all[arr[i] % all.length]);
  }
  return chars.join('');
}

export function AdminPage({ products, settings, onRefreshStore }: AdminPageProps) {
  const [token, setToken] = useState<string>('');
  const [currentAdminId, setCurrentAdminId] = useState<string>('velkor_admin');
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsSetup: boolean;
    envManaged: boolean;
    adminIdHint: string;
  }>({ loading: true, needsSetup: false, envManaged: false, adminIdHint: 'velkor_admin' });

  const [adminIdInput, setAdminIdInput] = useState('velkor_admin');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [pageSection, setPageSection] = useState<PageEditorSection>('home');

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<EnquiryStatus | 'All'>('All');
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  const [editingProduct, setEditingProduct] = useState<ProductFormState | null>(null);
  const [customColorInput, setCustomColorInput] = useState('');
  const [productError, setProductError] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingProductVideo, setUploadingProductVideo] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');

  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');
  const [settingsErrorMsg, setSettingsErrorMsg] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHeroMedia, setUploadingHeroMedia] = useState(false);
  const [heroMediaError, setHeroMediaError] = useState('');
  const [newHeroImageUrl, setNewHeroImageUrl] = useState('');

  // Change Admin ID / Password state
  const [credCurrentPassword, setCredCurrentPassword] = useState('');
  const [credNewAdminId, setCredNewAdminId] = useState('velkor_admin');
  const [credNewPassword, setCredNewPassword] = useState('');
  const [credConfirmPassword, setCredConfirmPassword] = useState('');
  const [showNewCredPass, setShowNewCredPass] = useState(false);
  const [credSaving, setCredSaving] = useState(false);
  const [credError, setCredError] = useState('');
  const [credSuccess, setCredSuccess] = useState('');

  useEffect(() => {
    setSettingsForm({
      ...settings,
      pageContent: settings.pageContent || DEFAULT_PAGE_CONTENT,
    });
  }, [settings]);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json()) as {
        needsSetup: boolean;
        envManaged: boolean;
        adminIdHint?: string;
      };
      const hint = data.adminIdHint || 'velkor_admin';
      setAuthStatus({
        loading: false,
        needsSetup: Boolean(data.needsSetup),
        envManaged: Boolean(data.envManaged),
        adminIdHint: hint,
      });
      setAdminIdInput(hint);
      setCredNewAdminId(hint);
      setCurrentAdminId(hint);
    } catch {
      setAuthStatus({ loading: false, needsSetup: false, envManaged: false, adminIdHint: 'velkor_admin' });
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const loadEnquiries = useCallback(async (authToken: string) => {
    setLoadingEnquiries(true);
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken('');
        return;
      }
      const data = (await res.json()) as { enquiries?: Enquiry[] };
      setEnquiries(data.enquiries || []);
    } finally {
      setLoadingEnquiries(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadEnquiries(token);
    }
  }, [token, loadEnquiries]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (adminIdInput.trim().length < 3) {
      setAuthError('Admin ID must be at least 3 characters.');
      return;
    }
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters for strong security.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: adminIdInput.trim(), password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; adminId?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Setup failed');
      }
      const id = data.adminId || adminIdInput.trim();
      setToken(data.token);
      setCurrentAdminId(id);
      setCredNewAdminId(id);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus((prev) => ({ ...prev, needsSetup: false, adminIdHint: id }));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to complete setup');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: adminIdInput.trim(), password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; adminId?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Invalid Admin ID or Password');
      }
      const id = data.adminId || adminIdInput.trim();
      setToken(data.token);
      setCurrentAdminId(id);
      setCredNewAdminId(id);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const uploadSingleImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('images', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = (await res.json()) as { urls?: string[]; error?: string };
    if (!res.ok || !data.urls?.[0]) {
      throw new Error(data.error || 'Photo upload failed');
    }
    return data.urls[0];
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editingProduct) return;
    setUploadingImages(true);
    setProductError('');
    try {
      const formData = new FormData();
      Array.from(files).slice(0, 6).forEach((file) => {
        formData.append('images', file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await res.json()) as { urls?: string[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setEditingProduct((prev) =>
        prev ? { ...prev, images: [...prev.images, ...(data.urls || [])] } : null,
      );
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleUploadProductVideo = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editingProduct) return;
    setUploadingProductVideo(true);
    setProductError('');
    try {
      const formData = new FormData();
      formData.append('media', files[0]);
      const res = await fetch('/api/admin/upload-media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'Video upload failed');
      setEditingProduct((prev) => (prev ? { ...prev, videoUrl: data.url || '' } : null));
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Product video upload failed');
    } finally {
      setUploadingProductVideo(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setProductError('');
    setSavingProduct(true);

    try {
      const payload = {
        name: editingProduct.name,
        productType: editingProduct.productType,
        fabricType: editingProduct.fabricType,
        price: Number(editingProduct.price),
        description: editingProduct.description,
        colors: editingProduct.colors,
        sizes: editingProduct.sizes,
        images: editingProduct.images,
        videoUrl: editingProduct.videoUrl,
        inStock: editingProduct.inStock,
        featured: editingProduct.featured,
      };
      const isEdit = Boolean(editingProduct.id);
      const url = isEdit ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (res.status === 401) {
        setToken('');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save product');
      setEditingProduct(null);
      await onRefreshStore();
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickToggle = async (product: Product, field: 'inStock' | 'featured') => {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ [field]: !product[field] }),
    });
    if (res.status === 401) {
      setToken('');
      return;
    }
    if (res.ok) {
      await onRefreshStore();
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      setToken('');
      return;
    }
    if (res.ok) {
      await onRefreshStore();
    }
  };

  const handleUpdateEnquiryStatus = async (id: number, status: EnquiryStatus) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) {
      setToken('');
      return;
    }
    if (res.ok) {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      setToken('');
      return;
    }
    if (res.ok) {
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    }
  };

  const handleUploadHeroVideo = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingHeroMedia(true);
    setHeroMediaError('');
    try {
      const formData = new FormData();
      formData.append('media', files[0]);
      const res = await fetch('/api/admin/upload-media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'Video upload failed');
      setSettingsForm((prev) => ({
        ...prev,
        heroVideoUrl: data.url || '',
        heroMediaMode: 'video',
      }));
    } catch (err) {
      setHeroMediaError(err instanceof Error ? err.message : 'Video upload failed');
    } finally {
      setUploadingHeroMedia(false);
    }
  };

  const handleUploadHeroImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingHeroMedia(true);
    setHeroMediaError('');
    try {
      const formData = new FormData();
      Array.from(files).slice(0, 6).forEach((file) => {
        formData.append('images', file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await res.json()) as { urls?: string[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Hero image upload failed');
      setSettingsForm((prev) => ({
        ...prev,
        heroImages: [...(prev.heroImages || []), ...(data.urls || [])],
      }));
    } catch (err) {
      setHeroMediaError(err instanceof Error ? err.message : 'Hero image upload failed');
    } finally {
      setUploadingHeroMedia(false);
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg('');
    setSettingsErrorMsg('');
    setHeroMediaError('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsForm),
      });
      if (res.status === 401) {
        setToken('');
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not save changes.');
      }
      await onRefreshStore();
      setSettingsSavedMsg('Saved! Changes are now live on the website.');
    } catch (err) {
      setSettingsErrorMsg(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredError('');
    setCredSuccess('');

    if (credNewAdminId.trim().length < 3) {
      setCredError('Admin ID must be at least 3 characters.');
      return;
    }
    if (credNewPassword.length < 8) {
      setCredError('New Password must be at least 8 characters.');
      return;
    }
    if (credNewPassword !== credConfirmPassword) {
      setCredError('New password and confirmation do not match.');
      return;
    }

    setCredSaving(true);
    try {
      const res = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: credCurrentPassword,
          newAdminId: credNewAdminId.trim(),
          newPassword: credNewPassword,
        }),
      });
      const data = (await res.json()) as { adminId?: string; error?: string };
      if (res.status === 401 && data.error !== 'Current password is incorrect.') {
        setToken('');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Could not update credentials.');
      const nextId = data.adminId || credNewAdminId.trim();
      setCurrentAdminId(nextId);
      setAdminIdInput(nextId);
      setCredCurrentPassword('');
      setCredNewPassword('');
      setCredConfirmPassword('');
      setCredSuccess(`Updated! Next time sign in with Admin ID "${nextId}" and your new password.`);
    } catch (err) {
      setCredError(err instanceof Error ? err.message : 'Failed to change credentials.');
    } finally {
      setCredSaving(false);
    }
  };

  const updatePageContent = (updater: (prev: PageContent) => PageContent) => {
    setSettingsForm((prev) => ({
      ...prev,
      pageContent: updater(prev.pageContent || DEFAULT_PAGE_CONTENT),
    }));
  };

  // Unauthenticated view (First-Run Setup or Sign In)
  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {authStatus.needsSetup ? 'Create VELKOR Admin Login' : 'VELKOR Admin Panel'}
            </h1>
            <p className="text-sm text-slate-600">
              {authStatus.needsSetup
                ? 'Set your Admin ID and a strong password once. You can change both anytime inside Settings.'
                : 'Sign in with your Admin ID and Password to manage products, website pages, photos, and videos.'}
            </p>
          </div>

          {authError ? (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
              {authError}
            </div>
          ) : null}

          {authStatus.loading ? (
            <div className="h-28 bg-slate-100 rounded-md animate-pulse" />
          ) : authStatus.needsSetup ? (
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div>
                <label htmlFor="setup-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Admin ID (Username)
                </label>
                <input
                  id="setup-id"
                  type="text"
                  required
                  value={adminIdInput}
                  onChange={(e) => setAdminIdInput(e.target.value)}
                  placeholder="velkor_admin"
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="setup-pass" className="block text-xs font-semibold text-slate-700">
                    Strong Password (min 8 chars)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const generated = generateHardPassword(14);
                      setPasswordInput(generated);
                      setConfirmPasswordInput(generated);
                      setShowAuthPassword(true);
                      setCopiedPass(false);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate Hard Password</span>
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="setup-pass"
                    type={showAuthPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full h-11 pl-3 pr-20 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono focus:outline-none focus:border-blue-700"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {passwordInput ? (
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(passwordInput);
                          setCopiedPass(true);
                        }}
                        className="p-1.5 rounded text-slate-500 hover:text-slate-900 cursor-pointer"
                        title="Copy password"
                      >
                        {copiedPass ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      className="p-1.5 rounded text-slate-500 hover:text-slate-900 cursor-pointer"
                      aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                    >
                      {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="setup-confirm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <input
                  id="setup-confirm"
                  type={showAuthPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono focus:outline-none focus:border-blue-700"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full h-11 px-4 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authSubmitting ? 'Saving Login...' : 'Save Admin ID & Password'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Admin ID
                </label>
                <input
                  id="login-id"
                  type="text"
                  required
                  value={adminIdInput}
                  onChange={(e) => setAdminIdInput(e.target.value)}
                  placeholder={authStatus.adminIdHint}
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showAuthPassword ? 'text' : 'password'}
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full h-11 pl-3 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono focus:outline-none focus:border-blue-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                    aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                  >
                    {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full h-11 px-4 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authSubmitting ? 'Signing In...' : 'Sign In to Admin Panel'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredEnquiries =
    enquiryFilter === 'All' ? enquiries : enquiries.filter((e) => e.status === enquiryFilter);
  const pc = settingsForm.pageContent || DEFAULT_PAGE_CONTENT;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-slate-500">
            Signed in as <span className="font-semibold text-slate-800">{currentAdminId}</span>
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
            VELKOR Easy Admin Panel
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                activeTab === 'products' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Products ({products.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsSavedMsg('');
                setActiveTab('pages');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                activeTab === 'pages' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Edit All Pages</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsSavedMsg('');
                setActiveTab('banner');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                activeTab === 'banner' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Home Banner / Video</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('enquiries')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                activeTab === 'enquiries' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Enquiries ({enquiries.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsSavedMsg('');
                setActiveTab('settings');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                activeTab === 'settings' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Logo, Contact &amp; Password</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setToken('')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PRODUCTS (Stock, Price, Colors, Sizes, Photos, Video) */}
      {activeTab === 'products' ? (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Manage T-Shirts &amp; Lowers
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click Edit on any product to change price, stock, colors, sizes, photos, or product video.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setProductError('');
                setCustomColorInput('');
                setEditingProduct({ ...EMPTY_PRODUCT_FORM });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Fabric</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Home Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={safeImageSrc(product.images[0])}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 truncate max-w-xs">{product.name}</p>
                          <p className="text-xs text-slate-500 font-mono">
                            {product.images.length} photo{product.images.length === 1 ? '' : 's'}
                            {product.videoUrl ? ' · Video attached' : ''} · {product.colors.length} colors
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{product.productType}</td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{product.fabricType}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      ₹{product.price}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(product, 'inStock')}
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          product.inStock
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(product, 'featured')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          product.featured
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        <span>{product.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setProductError('');
                            setCustomColorInput('');
                            setEditingProduct({
                              id: product.id,
                              name: product.name,
                              productType: product.productType,
                              fabricType: product.fabricType,
                              price: String(product.price),
                              description: product.description,
                              colors: product.colors,
                              sizes: product.sizes,
                              images: product.images,
                              videoUrl: product.videoUrl || '',
                              inStock: product.inStock,
                              featured: product.featured,
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-1.5 rounded text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* TAB 2: EDIT ALL WEBSITE PAGES (Non-Technical Friendly) */}
      {activeTab === 'pages' ? (
        <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Edit All Website Pages &amp; Photos
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick a page below, update any text or upload a new photo, and click Save Changes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'home', label: 'Home Cards' },
                  { id: 'about', label: 'About Us' },
                  { id: 'wholesale', label: 'Wholesale' },
                  { id: 'contact', label: 'Contact & Address' },
                  { id: 'fabrics', label: 'Fabrics Page' },
                  { id: 'policies', label: 'Policies' },
                ] as const
              ).map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setPageSection(sec.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    pageSection === sec.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          {settingsSavedMsg ? (
            <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{settingsSavedMsg}</span>
            </div>
          ) : null}
          {settingsErrorMsg ? (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
              {settingsErrorMsg}
            </div>
          ) : null}

          {/* Page Editor: Home Cards */}
          {pageSection === 'home' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* T-Shirts Category Card */}
                <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/50">
                  <h3 className="font-display text-sm font-bold text-slate-900">Home Category Card 1 (T-Shirts)</h3>
                  <div className="aspect-[16/9] rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={safeImageSrc(pc.home.categoryTshirtsImage)}
                      alt="T-Shirts category"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New T-Shirts Photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setSettingsErrorMsg('');
                        try {
                          const url = await uploadSingleImage(file);
                          updatePageContent((prev) => ({
                            ...prev,
                            home: { ...prev.home, categoryTshirtsImage: url },
                          }));
                        } catch (err) {
                          setSettingsErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Card Title</label>
                    <input
                      type="text"
                      value={pc.home.categoryTshirtsTitle}
                      onChange={(e) =>
                        updatePageContent((prev) => ({
                          ...prev,
                          home: { ...prev.home, categoryTshirtsTitle: e.target.value },
                        }))
                      }
                      className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Short Subtitle</label>
                    <input
                      type="text"
                      value={pc.home.categoryTshirtsTag}
                      onChange={(e) =>
                        updatePageContent((prev) => ({
                          ...prev,
                          home: { ...prev.home, categoryTshirtsTag: e.target.value },
                        }))
                      }
                      className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md"
                    />
                  </div>
                </div>

                {/* Lowers Category Card */}
                <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/50">
                  <h3 className="font-display text-sm font-bold text-slate-900">Home Category Card 2 (Lowers)</h3>
                  <div className="aspect-[16/9] rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={safeImageSrc(pc.home.categoryLowersImage)}
                      alt="Lowers category"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Lowers Photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setSettingsErrorMsg('');
                        try {
                          const url = await uploadSingleImage(file);
                          updatePageContent((prev) => ({
                            ...prev,
                            home: { ...prev.home, categoryLowersImage: url },
                          }));
                        } catch (err) {
                          setSettingsErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Card Title</label>
                    <input
                      type="text"
                      value={pc.home.categoryLowersTitle}
                      onChange={(e) =>
                        updatePageContent((prev) => ({
                          ...prev,
                          home: { ...prev.home, categoryLowersTitle: e.target.value },
                        }))
                      }
                      className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Short Subtitle</label>
                    <input
                      type="text"
                      value={pc.home.categoryLowersTag}
                      onChange={(e) =>
                        updatePageContent((prev) => ({
                          ...prev,
                          home: { ...prev.home, categoryLowersTag: e.target.value },
                        }))
                      }
                      className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Why VELKOR 4 Boxes */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="font-display text-sm font-bold text-slate-900">Why VELKOR (4 Highlight Cards)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {pc.home.whyItems.map((item, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-lg p-3 space-y-2 bg-slate-50/50">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updatePageContent((prev) => {
                            const next = [...prev.home.whyItems];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...prev, home: { ...prev.home, whyItems: next } };
                          })
                        }
                        className="w-full h-8 px-2.5 text-xs font-semibold bg-white border border-slate-200 rounded"
                      />
                      <input
                        type="text"
                        value={item.subtitle}
                        onChange={(e) =>
                          updatePageContent((prev) => {
                            const next = [...prev.home.whyItems];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            return { ...prev, home: { ...prev.home, whyItems: next } };
                          })
                        }
                        className="w-full h-8 px-2.5 text-xs bg-white border border-slate-200 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* Page Editor: About Us */}
          {pageSection === 'about' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">About Page Heading</label>
                    <input
                      type="text"
                      value={pc.about.heading}
                      onChange={(e) =>
                        updatePageContent((prev) => ({
                          ...prev,
                          about: { ...prev.about, heading: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">About Intro Text</label>
                    <textarea
                      rows={4}
                      value={pc.about.description}
                      onChange={(e) =>
                        updatePageContent((prev) => ({
                          ...prev,
                          about: { ...prev.about, description: e.target.value },
                        }))
                      }
                      className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">About Factory Photo</label>
                  <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={safeImageSrc(pc.about.factoryImage)}
                      alt="Factory"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Factory Photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setSettingsErrorMsg('');
                        try {
                          const url = await uploadSingleImage(file);
                          updatePageContent((prev) => ({
                            ...prev,
                            about: { ...prev.about, factoryImage: url },
                          }));
                        } catch (err) {
                          setSettingsErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-200">
                {pc.about.cards.map((card, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50">
                    <label className="block text-xs font-semibold text-slate-600">Card {idx + 1} Title</label>
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) =>
                        updatePageContent((prev) => {
                          const next = [...prev.about.cards];
                          next[idx] = { ...next[idx], title: e.target.value };
                          return { ...prev, about: { ...prev.about, cards: next } };
                        })
                      }
                      className="w-full h-9 px-2.5 text-sm font-semibold bg-white border border-slate-200 rounded"
                    />
                    <textarea
                      rows={3}
                      value={card.description}
                      onChange={(e) =>
                        updatePageContent((prev) => {
                          const next = [...prev.about.cards];
                          next[idx] = { ...next[idx], description: e.target.value };
                          return { ...prev, about: { ...prev.about, cards: next } };
                        })
                      }
                      className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Page Editor: Wholesale */}
          {pageSection === 'wholesale' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 max-w-3xl">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Wholesale Heading</label>
                  <input
                    type="text"
                    value={pc.wholesale.heading}
                    onChange={(e) =>
                      updatePageContent((prev) => ({
                        ...prev,
                        wholesale: { ...prev.wholesale, heading: e.target.value },
                      }))
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Wholesale Subtitle</label>
                  <textarea
                    rows={2}
                    value={pc.wholesale.description}
                    onChange={(e) =>
                      updatePageContent((prev) => ({
                        ...prev,
                        wholesale: { ...prev.wholesale, description: e.target.value },
                      }))
                    }
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pc.wholesale.models.map((mod, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50">
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) =>
                        updatePageContent((prev) => {
                          const next = [...prev.wholesale.models];
                          next[idx] = { ...next[idx], title: e.target.value };
                          return { ...prev, wholesale: { ...prev.wholesale, models: next } };
                        })
                      }
                      className="w-full h-9 px-2.5 text-sm font-semibold bg-white border border-slate-200 rounded"
                    />
                    <input
                      type="text"
                      value={mod.moq}
                      onChange={(e) =>
                        updatePageContent((prev) => {
                          const next = [...prev.wholesale.models];
                          next[idx] = { ...next[idx], moq: e.target.value };
                          return { ...prev, wholesale: { ...prev.wholesale, models: next } };
                        })
                      }
                      className="w-full h-8 px-2.5 text-xs font-mono bg-white border border-slate-200 rounded"
                    />
                    <textarea
                      rows={3}
                      value={mod.description}
                      onChange={(e) =>
                        updatePageContent((prev) => {
                          const next = [...prev.wholesale.models];
                          next[idx] = { ...next[idx], description: e.target.value };
                          return { ...prev, wholesale: { ...prev.wholesale, models: next } };
                        })
                      }
                      className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded"
                    />
                  </div>
                ))}
              </div>

              <div className="max-w-3xl">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Production Turnaround Note</label>
                <input
                  type="text"
                  value={pc.wholesale.turnaroundNote}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      wholesale: { ...prev.wholesale, turnaroundNote: e.target.value },
                    }))
                  }
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
            </div>
          ) : null}

          {/* Page Editor: Contact & Address */}
          {pageSection === 'contact' ? (
            <div className="space-y-4 max-w-3xl">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Page Heading</label>
                <input
                  type="text"
                  value={pc.contact.heading}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, heading: e.target.value },
                    }))
                  }
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Page Subtitle</label>
                <textarea
                  rows={2}
                  value={pc.contact.description}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, description: e.target.value },
                    }))
                  }
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Factory Address (Shown in Footer, Home, About &amp; Contact)
                </label>
                <textarea
                  rows={2}
                  value={pc.contact.factoryAddress}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, factoryAddress: e.target.value },
                    }))
                  }
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Hours</label>
                <input
                  type="text"
                  value={pc.contact.businessHours}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, businessHours: e.target.value },
                    }))
                  }
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
            </div>
          ) : null}

          {/* Page Editor: Fabrics */}
          {pageSection === 'fabrics' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 max-w-3xl">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fabrics Page Heading</label>
                  <input
                    type="text"
                    value={pc.fabrics.heading}
                    onChange={(e) =>
                      updatePageContent((prev) => ({
                        ...prev,
                        fabrics: { ...prev.fabrics, heading: e.target.value },
                      }))
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fabrics Intro</label>
                  <textarea
                    rows={2}
                    value={pc.fabrics.description}
                    onChange={(e) =>
                      updatePageContent((prev) => ({
                        ...prev,
                        fabrics: { ...prev.fabrics, description: e.target.value },
                      }))
                    }
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FABRIC_TYPES.map((fabric) => {
                  const spec = pc.fabrics.specs[fabric];
                  return (
                    <div key={fabric} className="border border-slate-200 rounded-lg p-4 space-y-2.5 bg-slate-50/50">
                      <h3 className="font-display text-base font-bold text-slate-900">{fabric}</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={spec.gsm}
                          onChange={(e) =>
                            updatePageContent((prev) => ({
                              ...prev,
                              fabrics: {
                                ...prev.fabrics,
                                specs: {
                                  ...prev.fabrics.specs,
                                  [fabric]: { ...spec, gsm: e.target.value },
                                },
                              },
                            }))
                          }
                          placeholder="GSM"
                          className="h-9 px-2.5 text-xs font-mono bg-white border border-slate-200 rounded"
                        />
                        <input
                          type="text"
                          value={spec.stretch}
                          onChange={(e) =>
                            updatePageContent((prev) => ({
                              ...prev,
                              fabrics: {
                                ...prev.fabrics,
                                specs: {
                                  ...prev.fabrics.specs,
                                  [fabric]: { ...spec, stretch: e.target.value },
                                },
                              },
                            }))
                          }
                          placeholder="Stretch"
                          className="h-9 px-2.5 text-xs bg-white border border-slate-200 rounded"
                        />
                      </div>
                      <input
                        type="text"
                        value={spec.bestFor}
                        onChange={(e) =>
                          updatePageContent((prev) => ({
                            ...prev,
                            fabrics: {
                              ...prev.fabrics,
                              specs: {
                                ...prev.fabrics.specs,
                                [fabric]: { ...spec, bestFor: e.target.value },
                              },
                            },
                          }))
                        }
                        placeholder="Best for..."
                        className="w-full h-9 px-2.5 text-xs bg-white border border-slate-200 rounded"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Page Editor: Policies */}
          {pageSection === 'policies' ? (
            <div className="space-y-4 max-w-3xl">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Privacy Policy Text</label>
                <textarea
                  rows={3}
                  value={pc.policies.privacySummary}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      policies: { ...prev.policies, privacySummary: e.target.value },
                    }))
                  }
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Terms &amp; Conditions Text</label>
                <textarea
                  rows={3}
                  value={pc.policies.termsSummary}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      policies: { ...prev.policies, termsSummary: e.target.value },
                    }))
                  }
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Shipping &amp; Bulk Delivery Policy Text</label>
                <textarea
                  rows={3}
                  value={pc.policies.shippingSummary}
                  onChange={(e) =>
                    updatePageContent((prev) => ({
                      ...prev,
                      policies: { ...prev.policies, shippingSummary: e.target.value },
                    }))
                  }
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
            </div>
          ) : null}

          <div className="pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-2.5 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingSettings ? 'Saving Page Changes...' : 'Save All Page Changes'}
            </button>
          </div>
        </form>
      ) : null}

      {/* TAB 3: HOME BANNER / VIDEO SETTINGS */}
      {activeTab === 'banner' ? (
        <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6 max-w-4xl">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Home Banner / Video Settings
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Switch between Background Video Mode and Background Image Mode, or upload hero media without touching code.
            </p>
          </div>

          {settingsSavedMsg ? (
            <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{settingsSavedMsg}</span>
            </div>
          ) : null}

          {heroMediaError ? (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
              {heroMediaError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hero Big Headline
              </label>
              <input
                type="text"
                value={settingsForm.heroHeadline}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hero Sub-Headline
              </label>
              <input
                type="text"
                value={settingsForm.heroSubheadline}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroSubheadline: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Hero Background Display Mode
            </label>
            <div className="inline-flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setSettingsForm({ ...settingsForm, heroMediaMode: 'image' })}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  settingsForm.heroMediaMode === 'image'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Background Image Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsForm({ ...settingsForm, heroMediaMode: 'video' })}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  settingsForm.heroMediaMode === 'video'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Film className="w-4 h-4" />
                <span>Background Video Mode</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Hero Background Video (MP4 / WebM)</h3>
                <p className="text-xs text-slate-500">
                  Plays muted and looped automatically. Falls back to Hero Images if blank or unavailable.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingHeroMedia ? 'Uploading...' : 'Upload Video (MP4)'}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={(e) => void handleUploadHeroVideo(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={settingsForm.heroVideoUrl}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroVideoUrl: e.target.value })}
                placeholder="Paste MP4 video URL (e.g. https://... or /uploads/...)"
                className="flex-1 h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
              />
              {settingsForm.heroVideoUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    setSettingsForm({ ...settingsForm, heroVideoUrl: '', heroMediaMode: 'image' })
                  }
                  className="px-3 h-10 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Clear Video
                </button>
              ) : null}
            </div>

            {safeImageSrc(settingsForm.heroVideoUrl) ? (
              <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-950 max-w-md aspect-video">
                <video
                  src={safeImageSrc(settingsForm.heroVideoUrl)}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Hero Background Images ({(settingsForm.heroImages || []).length})
                </h3>
                <p className="text-xs text-slate-500">
                  Shown as an automatic full-screen slider in Image Mode.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingHeroMedia ? 'Uploading...' : 'Upload Hero Images'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => void handleUploadHeroImages(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newHeroImageUrl}
                onChange={(e) => setNewHeroImageUrl(e.target.value)}
                placeholder="Or paste Hero Image URL (/uploads/... or https://...)"
                className="flex-1 h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newHeroImageUrl.trim();
                  if (!trimmed) return;
                  setSettingsForm({
                    ...settingsForm,
                    heroImages: [...(settingsForm.heroImages || []), trimmed],
                  });
                  setNewHeroImageUrl('');
                }}
                className="px-4 h-10 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Add Image
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(settingsForm.heroImages || []).map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="relative aspect-[16/9] rounded-lg border border-slate-200 overflow-hidden bg-slate-100"
                >
                  <img
                    src={safeImageSrc(img)}
                    alt={`Hero slide ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {(settingsForm.heroImages || []).length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsForm({
                          ...settingsForm,
                          heroImages: settingsForm.heroImages.filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                      title="Remove hero image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingSettings ? 'Saving Banner Settings...' : 'Save Home Banner & Video'}
            </button>
          </div>
        </form>
      ) : null}

      {/* TAB 4: ENQUIRIES */}
      {activeTab === 'enquiries' ? (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Customer Wholesale &amp; Custom Manufacturing Enquiries
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All enquiries submitted via Contact, Wholesale, and Product modals appear here.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['All', 'New', 'Contacted', 'Closed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setEnquiryFilter(status)}
                  className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    enquiryFilter === status ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loadingEnquiries ? (
            <div className="p-8 text-sm text-slate-500">Loading enquiries...</div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="font-display text-base font-semibold text-slate-900">No enquiries in this view</p>
              <p className="text-xs text-slate-500">
                New buyer enquiries submitted on the storefront will show up automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredEnquiries.map((enq) => (
                <div key={enq.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">#{enq.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-900 text-sm">{enq.customerName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-700">{enq.phone}</span>
                      {enq.email ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{enq.email}</span>
                        </>
                      ) : null}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{new Date(enq.createdAt + 'Z').toLocaleString()}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                      <span>Requirement: <strong>{enq.productRequirement}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Fabric: <strong>{enq.fabricPreference}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Qty: <strong>{enq.estimatedQuantity}</strong></span>
                      {enq.productName ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-blue-700 font-medium">Product: {enq.productName}</span>
                        </>
                      ) : null}
                    </div>

                    {enq.message ? (
                      <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded p-2.5 mt-2">
                        {enq.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={buildWhatsAppLink(
                        enq.phone,
                        `Hello ${enq.customerName}, thank you for your VELKOR wholesale enquiry (#${enq.id}) for ${enq.productRequirement} (${enq.fabricPreference}).`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <select
                      value={enq.status}
                      onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)}
                      className="h-8 px-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800"
                      aria-label={`Status for enquiry ${enq.id}`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Closed">Closed</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteEnquiry(enq.id)}
                      className="p-1.5 rounded text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                      title="Delete enquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 5: CONTACT SETTINGS & CHANGE ADMIN ID/PASSWORD */}
      {/* TAB 5: LOGO, CONTACT & ADMIN PASSWORD */}
      {activeTab === 'settings' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Logo, Contact & Top Bar Settings */}
          <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Company Logo, WhatsApp &amp; Contact Settings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update your company logo, WhatsApp order number, and email across the website.
              </p>
            </div>

            {settingsSavedMsg ? (
              <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{settingsSavedMsg}</span>
              </div>
            ) : null}

            {settingsErrorMsg ? (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
                {settingsErrorMsg}
              </div>
            ) : null}

            {/* Company Logo Upload / Preview */}
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  Company Logo (Header &amp; Footer)
                </span>
                {settingsForm.logoUrl ? (
                  <button
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, logoUrl: '' })}
                    className="text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    Remove Logo
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="h-14 min-w-[120px] px-3 rounded-md border border-slate-200 bg-white flex items-center justify-center">
                  {safeImageSrc(settingsForm.logoUrl) ? (
                    <img
                      src={safeImageSrc(settingsForm.logoUrl)}
                      alt="Company logo preview"
                      className="h-10 w-auto max-w-[140px] object-contain"
                    />
                  ) : (
                    <span className="font-display text-base font-bold text-slate-900">VELKOR</span>
                  )}
                </div>

                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingLogo(true);
                      setSettingsErrorMsg('');
                      setSettingsSavedMsg('');
                      try {
                        const url = await uploadSingleImage(file);
                        setSettingsForm((prev) => ({ ...prev, logoUrl: url }));
                      } catch (err) {
                        setSettingsErrorMsg(err instanceof Error ? err.message : 'Logo upload failed.');
                      } finally {
                        setUploadingLogo(false);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <input
                type="text"
                value={settingsForm.logoUrl || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                placeholder="Or paste logo image link (PNG/JPG/WebP)..."
                className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-md"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp Order Number (with 91 country code)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Display Phone Number
                </label>
                <input
                  type="text"
                  value={settingsForm.contactPhone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settingsForm.contactEmail}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Top Announcement Bar Text
                </label>
                <input
                  type="text"
                  value={settingsForm.announcementText}
                  onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Logo & Contact Settings'}
            </button>
          </form>

          {/* Change Admin ID & Password */}
          <form onSubmit={handleChangeCredentials} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Change Admin ID &amp; Password
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your Admin ID or set a new strong password anytime.
                </p>
              </div>
            </div>

            {authStatus.envManaged ? (
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-800">
                Admin login is currently managed by hosting environment variables (ADMIN_ID / ADMIN_PASSWORD). Update them in your hosting Secrets panel.
              </div>
            ) : null}

            {credError ? (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
                {credError}
              </div>
            ) : null}

            {credSuccess ? (
              <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{credSuccess}</span>
              </div>
            ) : null}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={credCurrentPassword}
                  onChange={(e) => setCredCurrentPassword(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  New Admin ID *
                </label>
                <input
                  type="text"
                  required
                  value={credNewAdminId}
                  onChange={(e) => setCredNewAdminId(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    New Strong Password (min 8 chars) *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const gen = generateHardPassword(14);
                      setCredNewPassword(gen);
                      setCredConfirmPassword(gen);
                      setShowNewCredPass(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Suggest Hard Password</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewCredPass ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={credNewPassword}
                    onChange={(e) => setCredNewPassword(e.target.value)}
                    className="w-full h-10 pl-3 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewCredPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 cursor-pointer"
                  >
                    {showNewCredPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm New Password *
                </label>
                <input
                  type={showNewCredPass ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={credConfirmPassword}
                  onChange={(e) => setCredConfirmPassword(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={credSaving || authStatus.envManaged}
              className="px-5 py-2.5 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {credSaving ? 'Updating...' : 'Update Admin ID & Password'}
            </button>
          </form>
        </div>
      ) : null}

      {/* Add / Edit Product Modal (Photos, Video, Stock, Price, Colors, Sizes) */}
      {editingProduct ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {productError ? (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
                {productError}
              </div>
            ) : null}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g. VELKOR Core NS Terry Crew T-Shirt"
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={editingProduct.productType}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, productType: e.target.value as ProductType })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  >
                    {PRODUCT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fabric Type *</label>
                  <select
                    value={editingProduct.fabricType}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fabricType: e.target.value as FabricType })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                  >
                    {FABRIC_TYPES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Wholesale Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100000}
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md font-mono"
                  />
                </div>

                <div className="flex items-end gap-5 pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.inStock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                    <span>In Stock</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.featured}
                      onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                    <span>Show on Home Page</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md"
                />
              </div>

              {/* Colors (Preset + Custom Color) */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">Available Colors</span>
                <div className="flex flex-wrap gap-2">
                  {Array.from(
                    new Set([...PRODUCT_COLORS.map((c) => c.name), ...editingProduct.colors]),
                  ).map((colorName) => {
                    const checked = editingProduct.colors.includes(colorName);
                    return (
                      <button
                        key={colorName}
                        type="button"
                        onClick={() => {
                          const next = checked
                            ? editingProduct.colors.filter((x) => x !== colorName)
                            : [...editingProduct.colors, colorName];
                          setEditingProduct({ ...editingProduct, colors: next });
                        }}
                        className={`px-2.5 py-1 rounded border text-xs font-medium cursor-pointer ${
                          checked ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {colorName}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customColorInput}
                    onChange={(e) => setCustomColorInput(e.target.value)}
                    placeholder="Add extra color name (e.g. Royal Blue)"
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = customColorInput.trim();
                      if (!trimmed) return;
                      if (!editingProduct.colors.includes(trimmed)) {
                        setEditingProduct({
                          ...editingProduct,
                          colors: [...editingProduct.colors, trimmed],
                        });
                      }
                      setCustomColorInput('');
                    }}
                    className="px-3 h-9 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Add Color
                  </button>
                </div>
              </div>

              {/* Sizes */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">Available Sizes</span>
                <div className="flex flex-wrap gap-2">
                  {PRODUCT_SIZES.map((s) => {
                    const checked = editingProduct.sizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          const next = checked
                            ? editingProduct.sizes.filter((x) => x !== s)
                            : [...editingProduct.sizes, s];
                          setEditingProduct({ ...editingProduct, sizes: next });
                        }}
                        className={`px-3 py-1 rounded border font-mono text-xs font-semibold cursor-pointer ${
                          checked ? 'bg-blue-700 text-white border-blue-700' : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Photo Uploader */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Product Photos ({editingProduct.images.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImages ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => void handleUploadFiles(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste photo URL (/uploads/... or https://...)"
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newImageUrl.trim();
                      if (!trimmed) return;
                      setEditingProduct({
                        ...editingProduct,
                        images: [...editingProduct.images, trimmed],
                      });
                      setNewImageUrl('');
                    }}
                    className="px-3 h-9 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Add Photo URL
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {editingProduct.images.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      className="relative group aspect-[4/3] rounded border border-slate-200 overflow-hidden bg-slate-100"
                    >
                      <img
                        src={safeImageSrc(img)}
                        alt={`Product upload ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            images: editingProduct.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                        title="Remove photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Video Uploader (MP4 / WebM) */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Product Video (Optional MP4 / WebM)
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer">
                    <Film className="w-3.5 h-3.5" />
                    <span>{uploadingProductVideo ? 'Uploading Video...' : 'Upload Video'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      onChange={(e) => void handleUploadProductVideo(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingProduct.videoUrl}
                    onChange={(e) => setEditingProduct({ ...editingProduct, videoUrl: e.target.value })}
                    placeholder="Paste product video URL or upload above"
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-md font-mono"
                  />
                  {editingProduct.videoUrl ? (
                    <button
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, videoUrl: '' })}
                      className="px-3 h-9 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>

                {safeImageSrc(editingProduct.videoUrl) ? (
                  <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-950 max-w-xs aspect-video">
                    <video
                      src={safeImageSrc(editingProduct.videoUrl)}
                      controls
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-md border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
