import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  RotateCcw,
  CheckCircle,
  EyeOff,
  Package,
  Info,
  Coffee,
  ArrowUpDown,
  X,
  AlertTriangle,
  ArrowDownCircle,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Check,
  ArrowUpRight,
  Star,
  Image as ImageIcon,
  SlidersHorizontal,
  ChevronDown,
  FolderTree,
} from 'lucide-react';
import { Product } from '../../../shared/types/index.ts';
import { formatCurrencyBRL } from '../../../shared/logic/cafeRules.ts';
import {
  ProductModal,
  getStoredWeeklySpecialBannerBg,
  saveStoredWeeklySpecialBannerBg,
  compressBannerImageFile,
  DEFAULT_WEEKLY_SPECIAL_BANNER_BG,
} from './ProductModal.tsx';
import { ComboBuilderModal } from './ComboBuilderModal.tsx';
import { CategoryManagerModal } from './CategoryManagerModal.tsx';
import {
  CATEGORIES_UPDATED_EVENT,
  getAllCategories,
  getAllSubcategoriesForCategory,
  addCategoryInConfig,
  renameCategoryInConfig,
  deleteCategoryInConfig,
  addSubcategoryInConfig,
  renameSubcategoryInConfig,
  deleteSubcategoryInConfig,
} from '../utils/categoryConfig.ts';
import {
  hasCustomComboBanner,
  setComboBannerInConfig,
  removeComboBannerInConfig,
  COMBO_BANNERS_UPDATED_EVENT,
} from '../utils/comboBannerConfig.ts';
import { compressComboBannerImageFile } from '../utils/imageProcessing.ts';

interface ProductsViewProps {
  products: Product[];
  onCreateProduct: (data: Partial<Product>) => Promise<void>;
  onUpdateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  onBatchUpdateProducts?: (
    updatesList: Array<{ id: string; updates: Partial<Product> }>,
    successMessage?: string
  ) => Promise<void>;
  onSoftDeleteProduct: (id: string) => Promise<void>;
  onRestoreProduct: (id: string) => Promise<void>;
}

type ProductSortOption =
  | 'NEWEST'
  | 'NAME_ASC'
  | 'PRICE_DESC'
  | 'PRICE_ASC'
  | 'MARGIN_DESC'
  | 'STOCK_ASC';

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onCreateProduct,
  onUpdateProduct,
  onBatchUpdateProducts,
  onSoftDeleteProduct,
  onRestoreProduct,
}) => {
  // Filtros e ordenação
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'inativo' | 'ALERTA'>('ALL');
  const [sortBy, setSortBy] = useState<ProductSortOption>('NEWEST');
  const [viewMode, setViewMode] = useState<'GRID' | 'TABLE'>('GRID');

  // Reseta subcategoria quando categoria muda
  useEffect(() => {
    setSelectedSubcategory('ALL');
  }, [selectedCategory]);

  // Paginação
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(9);

  // Modal de Criação / Edição
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Modal Dedicado do Criador de Combos
  const [isComboModalOpen, setIsComboModalOpen] = useState(false);
  const [comboToEdit, setComboToEdit] = useState<Product | null>(null);

  // Modal de Confirmação de Exclusão Lógica (Desativação)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Menu unificado "Gerenciar cardápio" & Gerenciador de Categorias/Subcategorias
  const [isManageMenuOpen, setIsManageMenuOpen] = useState(false);
  const manageMenuRef = useRef<HTMLDivElement | null>(null);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [categoriesVersion, setCategoriesVersion] = useState(0);

  useEffect(() => {
    const handleSync = () => setCategoriesVersion((v) => v + 1);
    window.addEventListener(CATEGORIES_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(CATEGORIES_UPDATED_EVENT, handleSync);
  }, []);

  useEffect(() => {
    if (!isManageMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (manageMenuRef.current && !manageMenuRef.current.contains(e.target as Node)) {
        setIsManageMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsManageMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isManageMenuOpen]);

  const applyBatchUpdates = async (
    updatesList: Array<{ id: string; updates: Partial<Product> }>,
    successMessage?: string
  ) => {
    if (updatesList.length === 0) return;
    if (onBatchUpdateProducts) {
      await onBatchUpdateProducts(updatesList, successMessage);
    } else {
      for (const item of updatesList) {
        await onUpdateProduct(item.id, item.updates);
      }
    }
  };

  const handleCreateCategory = (newCat: string) => {
    addCategoryInConfig(newCat);
  };

  const handleRenameCategory = async (oldName: string, newName: string) => {
    const updatesList = products
      .filter((p) => p.category === oldName)
      .map((p) => ({ id: p.id, updates: { category: newName } }));
    await applyBatchUpdates(
      updatesList,
      `Categoria "${oldName}" renomeada para "${newName}"!`
    );
    renameCategoryInConfig(oldName, newName);
    if (selectedCategory === oldName) {
      setSelectedCategory(newName);
    }
  };

  const handleDeleteCategory = async (name: string, replacementCategory?: string) => {
    if (replacementCategory) {
      const updatesList = products
        .filter((p) => p.category === name)
        .map((p) => ({
          id: p.id,
          updates: { category: replacementCategory, subcategory: '' },
        }));
      await applyBatchUpdates(
        updatesList,
        `Categoria "${name}" excluída e produtos movidos para "${replacementCategory}".`
      );
    }
    deleteCategoryInConfig(name);
    if (selectedCategory === name) {
      setSelectedCategory('ALL');
    }
  };

  const handleCreateSubcategory = (category: string, subName: string) => {
    addSubcategoryInConfig(category, subName);
  };

  const handleRenameSubcategory = async (category: string, oldSub: string, newSub: string) => {
    const updatesList = products
      .filter((p) => p.category === category && p.subcategory === oldSub)
      .map((p) => ({ id: p.id, updates: { subcategory: newSub } }));
    await applyBatchUpdates(
      updatesList,
      `Subcategoria "${oldSub}" renomeada para "${newSub}"!`
    );
    renameSubcategoryInConfig(category, oldSub, newSub);
    if (selectedCategory === category && selectedSubcategory === oldSub) {
      setSelectedSubcategory(newSub);
    }
  };

  const handleDeleteSubcategory = async (category: string, subName: string) => {
    const updatesList = products
      .filter((p) => p.category === category && p.subcategory === subName)
      .map((p) => ({ id: p.id, updates: { subcategory: '' } }));
    await applyBatchUpdates(updatesList, `Subcategoria "${subName}" excluída.`);
    deleteSubcategoryInConfig(category, subName);
    if (selectedCategory === category && selectedSubcategory === subName) {
      setSelectedSubcategory('ALL');
    }
  };

  // Resetar página ao alterar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, selectedSubcategory, selectedStatus, sortBy, itemsPerPage, viewMode]);

  // Categorias visíveis (padrão não ocultas + personalizadas + usadas em produtos)
  const categories = useMemo(
    () => getAllCategories(products),
    [products, categoriesVersion]
  );

  // Produto atualmente ativo como "Especial da Semana" no topo do cardápio
  const currentWeeklySpecialId = useMemo(() => {
    const active = products.filter((p) => p.status === 'ativo');
    const explicit = active.find((p) => p.isWeeklySpecial);
    if (explicit) return explicit.id;
    const fallback =
      active.find((p) => p.id === 'prod_cappuccino') ||
      active.find((p) => p.category === 'Cafés Especiais') ||
      active[0];
    return fallback?.id;
  }, [products]);

  // Imagem de fundo personalizada para o banner "Especial da Semana"
  const [bannerBgUrl, setBannerBgUrl] = useState<string>(() => getStoredWeeklySpecialBannerBg());
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleSync = () => setBannerBgUrl(getStoredWeeklySpecialBannerBg());
    window.addEventListener('aroma-banner-bg-updated', handleSync);
    return () => window.removeEventListener('aroma-banner-bg-updated', handleSync);
  }, []);

  const handleBannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressBannerImageFile(file);
      saveStoredWeeklySpecialBannerBg(compressed);
      setBannerBgUrl(compressed);
    } catch {
      // ignore
    }
    e.target.value = '';
  };

  const handleClearBannerBg = () => {
    saveStoredWeeklySpecialBannerBg('');
    setBannerBgUrl('');
  };

  // Banners horizontais personalizados por combo para o carrossel do cardápio
  const [comboBannersVersion, setComboBannersVersion] = useState(0);
  const comboBannerInputRef = useRef<HTMLInputElement | null>(null);
  const targetComboBannerIdRef = useRef<string | null>(null);

  useEffect(() => {
    const handleSync = () => setComboBannersVersion((v) => v + 1);
    window.addEventListener(COMBO_BANNERS_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(COMBO_BANNERS_UPDATED_EVENT, handleSync);
  }, []);

  const handleOpenComboBannerUpload = (comboId: string) => {
    targetComboBannerIdRef.current = comboId;
    comboBannerInputRef.current?.click();
  };

  const handleComboBannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const comboId = targetComboBannerIdRef.current;
    e.target.value = '';
    targetComboBannerIdRef.current = null;
    if (!file || !comboId) return;
    try {
      const compressed = await compressComboBannerImageFile(file);
      setComboBannerInConfig(comboId, compressed);
      setComboBannersVersion((v) => v + 1);
    } catch {
      // ignore
    }
  };

  const handleClearComboBanner = (comboId: string) => {
    removeComboBannerInConfig(comboId);
    setComboBannersVersion((v) => v + 1);
  };

  // Subcategorias disponíveis para a categoria atualmente selecionada
  const availableSubcategoriesForSelectedCat = useMemo(() => {
    if (selectedCategory === 'ALL') return [];
    return getAllSubcategoriesForCategory(selectedCategory, products);
  }, [selectedCategory, products, categoriesVersion]);

  const activeProducts = products.filter((p) => p.status === 'ativo');
  const activeCount = activeProducts.length;
  const inactiveProducts = products.filter((p) => p.status === 'inativo');
  const inactiveCount = inactiveProducts.length;
  const alertStockCount = activeProducts.filter(
    (p) => p.stockQuantity <= p.minStockThreshold
  ).length;

  const relevantProducts = selectedStatus === 'inativo' ? inactiveProducts : activeProducts;
  const totalCount = relevantProducts.length;

  // Filtragem (com verificações seguras contra valores nulos/indefinidos)
  const filteredProducts = products.filter((p) => {
    const q = (search || '').toLowerCase().trim();
    const nameMatch = (p.name || '').toLowerCase().includes(q);
    const descMatch = p.description ? p.description.toLowerCase().includes(q) : false;
    const catMatch = (p.category || '').toLowerCase().includes(q);
    const subcatMatch = p.subcategory ? p.subcategory.toLowerCase().includes(q) : false;
    const matchesSearch = !q || nameMatch || descMatch || catMatch || subcatMatch;

    const matchesCategory =
      selectedCategory === 'ALL' || p.category === selectedCategory;

    const matchesSubcategory =
      selectedSubcategory === 'ALL' || p.subcategory === selectedSubcategory;

    let matchesStatus = true;
    if (selectedStatus === 'inativo') {
      matchesStatus = p.status === 'inativo';
    } else if (selectedStatus === 'ALERTA') {
      matchesStatus = p.status === 'ativo' && p.stockQuantity <= p.minStockThreshold;
    } else {
      // Por padrão em 'ALL', exibe apenas produtos ativos no cardápio.
      // Os itens inativados são retirados da tabela comum com os outros e só aparecem no botão "Itens Inativados"
      matchesStatus = p.status === 'ativo';
    }

    return matchesSearch && matchesCategory && matchesSubcategory && matchesStatus;
  });

  // Ordenação
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    // Manter ativos antes de inativos quando estiver em ALL, exceto se filtrado
    if (selectedStatus === 'ALL' && a.status !== b.status) {
      return a.status === 'ativo' ? -1 : 1;
    }
    if (sortBy === 'NEWEST') {
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    }
    if (sortBy === 'NAME_ASC') {
      return a.name.localeCompare(b.name, 'pt-BR');
    }
    if (sortBy === 'PRICE_DESC') {
      return b.price - a.price;
    }
    if (sortBy === 'PRICE_ASC') {
      return a.price - b.price;
    }
    if (sortBy === 'MARGIN_DESC') {
      const marginA = a.price > 0 ? (a.price - a.costPrice) / a.price : 0;
      const marginB = b.price > 0 ? (b.price - b.costPrice) / b.price : 0;
      return marginB - marginA;
    }
    if (sortBy === 'STOCK_ASC') {
      return a.stockQuantity - b.stockQuantity;
    }
    return 0;
  });

  // Paginação
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedProducts.length);
  const paginatedProducts = sortedProducts.slice(startIndex, endIndex);

  const hasActiveFilters =
    search !== '' ||
    selectedCategory !== 'ALL' ||
    selectedSubcategory !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    sortBy !== 'NEWEST';

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('ALL');
    setSelectedSubcategory('ALL');
    setSelectedStatus('ALL');
    setSortBy('NEWEST');
  };

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenCreateCombo = () => {
    setComboToEdit(null);
    setIsComboModalOpen(true);
  };

  const handleOpenEditCombo = (product: Product) => {
    setComboToEdit(product);
    setIsComboModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    if (product.isCombo) {
      handleOpenEditCombo(product);
      return;
    }
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleSaveCombo = async (comboData: Partial<Product>) => {
    if (comboToEdit) {
      await onUpdateProduct(comboToEdit.id, comboData);
    } else {
      await onCreateProduct(comboData);
      setCurrentPage(1);
      setSortBy('NEWEST');
    }
  };

  const handleSaveProduct = async (data: Partial<Product>) => {
    if (editingProduct) {
      await onUpdateProduct(editingProduct.id, data);
    } else {
      await onCreateProduct(data);
      setCurrentPage(1);
      setSortBy('NEWEST');
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await onSoftDeleteProduct(productToDelete.id);
      setProductToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="w-full bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-stone-200/80 space-y-5 text-[#35312F]"
      style={{ zoom: 1.05 }}
    >
      {/* 1. Cabeçalho da Página: Minimalista, Elegante e Profissional */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-stone-100">
        <div className="space-y-0.5">
          {/* Breadcrumb Discreto */}
          <nav className="flex items-center space-x-1.5 text-xs text-stone-400 font-medium">
            <span className="hover:text-[#35312F] transition">Cardápio</span>
            <span>/</span>
            <span className="text-[#850D2C] font-semibold">
              {selectedCategory === 'ALL' ? 'Catálogo de Produtos' : selectedCategory}
            </span>
          </nav>

          {/* Título com Fonte Amarego da Identidade */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <h1
              className="text-2xl sm:text-3xl font-normal text-[#35312F] tracking-tight"
              style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
            >
              Catálogo de Produtos
            </h1>
          </div>

          {/* Subtítulo Curto */}
          <p className="text-xs text-stone-500">
            Gerencie itens do cardápio digital, preços, margens de lucro e disponibilidade com preservação de histórico.
          </p>
        </div>

        {/* Botões Principais no Cabeçalho */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
          <div ref={manageMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsManageMenuOpen((prev) => !prev)}
              aria-expanded={isManageMenuOpen}
              className="inline-flex items-center space-x-2 h-8.5 px-3.5 rounded-full text-xs font-semibold text-[#850D2C] bg-[#850D2C]/10 hover:bg-[#850D2C] hover:text-white border border-[#850D2C]/20 shadow-xs transition cursor-pointer"
              title="Gerenciar banner, combos, categorias e subcategorias"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Gerenciar cardápio</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  isManageMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isManageMenuOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-stone-200/90 p-2 z-40 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                {/* 1. Fundo do banner */}
                <div className="rounded-xl hover:bg-amber-50/70 transition p-2.5 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsManageMenuOpen(false);
                      bannerFileInputRef.current?.click();
                    }}
                    className="w-full flex items-center space-x-3 text-left cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-100/80 text-[#924529] flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-bold text-[#35312F] block">
                        Fundo do banner
                      </span>
                      <span className="text-[11px] text-stone-500 block">
                        Medida ideal: 1024 × 380 px (ou 2048 × 760 px)
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-2 pl-11 pt-1.5 border-t border-stone-100">
                    <img
                      src={bannerBgUrl || DEFAULT_WEEKLY_SPECIAL_BANNER_BG}
                      alt="Prévia do banner"
                      className="w-14 h-6 rounded-md object-cover border border-stone-200 shrink-0"
                    />
                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsManageMenuOpen(false);
                          bannerFileInputRef.current?.click();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#924529] text-[11px] font-semibold transition cursor-pointer"
                      >
                        Trocar
                      </button>
                      {bannerBgUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            handleClearBannerBg();
                            setIsManageMenuOpen(false);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#850D2C] text-[11px] font-semibold transition cursor-pointer"
                        >
                          Restaurar padrão
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Criar combo */}
                <button
                  type="button"
                  onClick={() => {
                    setIsManageMenuOpen(false);
                    handleOpenCreateCombo();
                  }}
                  className="w-full flex items-center space-x-3 text-left p-2.5 rounded-xl hover:bg-[#850D2C]/5 transition cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#850D2C]/10 text-[#850D2C] flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#35312F] block">
                      Criar combo
                    </span>
                    <span className="text-[11px] text-stone-500 block">
                      Monte combos promocionais com desconto
                    </span>
                  </div>
                </button>

                {/* 3. Categorias e subcategorias */}
                <button
                  type="button"
                  onClick={() => {
                    setIsManageMenuOpen(false);
                    setIsCategoryManagerOpen(true);
                  }}
                  className="w-full flex items-center space-x-3 text-left p-2.5 rounded-xl hover:bg-stone-100/80 transition cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                    <FolderTree className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#35312F] block">
                      Categorias e subcategorias
                    </span>
                    <span className="text-[11px] text-stone-500 block">
                      Gerenciar nomes, imagens dos cards e subcategorias
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center space-x-2 h-8.5 px-4 rounded-full text-xs font-semibold text-white bg-[#850D2C] hover:bg-[#6e0a24] active:bg-[#58071c] shadow-xs transition cursor-pointer"
            title="Adicionar novo produto ao cardápio"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>Cadastrar produto</span>
          </button>
        </div>
      </div>

      {/* 2. Abas de Categorias Refinadas + Alternador de Visualização (Grade / Lista) lado a lado na mesma linha */}
      <div className="flex items-center gap-2.5 pt-0.5 pb-0.5 overflow-x-auto scrollbar-none w-full">
        <div className="inline-flex items-center p-1 bg-stone-100/90 rounded-2xl border border-stone-200/80 gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition duration-150 cursor-pointer shrink-0 ${
              selectedCategory === 'ALL'
                ? 'bg-[#850D2C] text-white shadow-2xs'
                : 'text-stone-600 hover:text-[#35312F] hover:bg-white/60'
            }`}
          >
            <Coffee
              className={`w-3.5 h-3.5 shrink-0 ${
                selectedCategory === 'ALL' ? 'text-white' : 'text-stone-400'
              }`}
            />
            <span>Todas</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold leading-none transition ${
                selectedCategory === 'ALL'
                  ? 'bg-white/20 text-white'
                  : 'bg-stone-200/80 text-stone-600'
              }`}
            >
              {totalCount}
            </span>
          </button>

          {categories.map((cat) => {
            const count = relevantProducts.filter((p) => p.category === cat).length;
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition duration-150 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#850D2C] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-[#35312F] hover:bg-white/60'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none transition ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-stone-200/80 text-stone-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Alternador de Visualização: Grade vs Tabela - Posicionado ao lado dos filtros na mesma linha */}
        <div className="inline-flex p-1 bg-stone-100/90 rounded-xl border border-stone-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('GRID')}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              viewMode === 'GRID'
                ? 'bg-white text-[#35312F] shadow-2xs'
                : 'text-stone-500 hover:text-[#35312F]'
            }`}
            title="Visualização em cards com fotos"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grade</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('TABLE')}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              viewMode === 'TABLE'
                ? 'bg-white text-[#35312F] shadow-2xs'
                : 'text-stone-500 hover:text-[#35312F]'
            }`}
            title="Visualização em lista compacta"
          >
            <List className="w-3.5 h-3.5" />
            <span>Lista</span>
          </button>
        </div>
      </div>

      {/* 2.5 Filtro Rápido de Subcategorias (visível quando uma categoria está selecionada) */}
      {selectedCategory !== 'ALL' && availableSubcategoriesForSelectedCat.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1.5 px-3 bg-stone-100/70 rounded-2xl border border-stone-200/60 animate-in fade-in">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider shrink-0 mr-1">
            Subcategorias:
          </span>
          <button
            type="button"
            onClick={() => setSelectedSubcategory('ALL')}
            className={`h-6.5 px-3 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
              selectedSubcategory === 'ALL'
                ? 'bg-[#850D2C] text-white shadow-2xs'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200/60'
            }`}
          >
            Todas
          </button>
          {availableSubcategoriesForSelectedCat.map((sub: string) => {
            const count = relevantProducts.filter(
              (p) => p.category === selectedCategory && p.subcategory === sub
            ).length;
            const isSubActive = selectedSubcategory === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`h-6.5 px-2.5 rounded-full text-xs font-medium transition cursor-pointer shrink-0 inline-flex items-center space-x-1.5 ${
                  isSubActive
                    ? 'bg-[#850D2C] text-white shadow-2xs'
                    : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200/60'
                }`}
              >
                <span>{sub}</span>
                {count > 0 && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSubActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Barra de Filtros: Dimensões Padronizadas (h-8), Chips Compactos e Busca */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pt-0.5">
        {/* Lado Esquerdo: Chips de Status Compactos e Botão Dedicado de Itens Inativados */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedStatus('ALL')}
            className={`h-8 px-3 rounded-full text-xs font-semibold transition flex items-center space-x-1.5 cursor-pointer ${
              selectedStatus === 'ALL'
                ? 'bg-[#850D2C] text-white shadow-2xs'
                : 'bg-stone-50 text-[#35312F] hover:bg-stone-100 border border-stone-200'
            }`}
          >
            <span>Todos</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                selectedStatus === 'ALL'
                  ? 'bg-white/20 text-white'
                  : 'bg-stone-200/70 text-stone-600'
              }`}
            >
              {activeCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus('ALERTA')}
            className={`h-8 px-3 rounded-full text-xs font-medium transition flex items-center space-x-1.5 cursor-pointer ${
              selectedStatus === 'ALERTA'
                ? 'bg-[#850D2C] text-white shadow-2xs'
                : 'bg-stone-50 text-[#35312F] hover:bg-stone-100 border border-stone-200'
            }`}
          >
            <span>Estoque Baixo / Esgotado</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                selectedStatus === 'ALERTA'
                  ? 'bg-white/20 text-white'
                  : 'bg-amber-100/70 text-[#924529]'
              }`}
            >
              {alertStockCount}
            </span>
          </button>

          {/* Botão dedicado apenas para os itens inativados (posicionado no local indicado) */}
          <button
            type="button"
            onClick={() => setSelectedStatus(selectedStatus === 'inativo' ? 'ALL' : 'inativo')}
            className={`h-8 px-3 rounded-full text-xs font-medium transition flex items-center space-x-1.5 cursor-pointer ${
              selectedStatus === 'inativo'
                ? 'bg-[#850D2C] text-white shadow-2xs ring-2 ring-[#850D2C]/25'
                : 'bg-stone-50 hover:bg-rose-50 text-stone-600 hover:text-[#850D2C] border border-stone-200'
            }`}
            title="Visualizar apenas os itens que foram inativados do catálogo"
          >
            <EyeOff className="w-3.5 h-3.5 shrink-0" />
            <span>Itens Inativados</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                selectedStatus === 'inativo'
                  ? 'bg-white/20 text-white'
                  : 'bg-rose-100/80 text-[#850D2C]'
              }`}
            >
              {inactiveCount}
            </span>
          </button>
        </div>

        {/* Lado Direito: Ordenação, Pesquisa Compacta e Botão Limpar */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="relative shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
              className="h-8 rounded-full border border-stone-200 pl-7 pr-7 text-xs bg-stone-50 text-[#35312F] font-medium focus:ring-1 focus:ring-[#850D2C] focus:outline-none transition appearance-none cursor-pointer"
              title="Critério de ordenação dos produtos"
            >
              <option value="NEWEST">Mais recentes 1º</option>
              <option value="NAME_ASC">Nome (A - Z)</option>
              <option value="PRICE_DESC">Maior preço 1º</option>
              <option value="PRICE_ASC">Menor preço 1º</option>
              <option value="MARGIN_DESC">Maior margem 1º</option>
              <option value="STOCK_ASC">Menor estoque 1º</option>
            </select>
            <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400">
              <ArrowUpDown className="w-3 h-3" />
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar produto ou descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-7 text-xs rounded-full border border-stone-200 bg-stone-50 text-[#35312F] placeholder-stone-400 focus:ring-1 focus:ring-[#850D2C] focus:border-[#850D2C] focus:bg-white focus:outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                title="Limpar pesquisa"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center space-x-1 h-8 px-2.5 text-xs text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition shrink-0 cursor-pointer"
              title="Restaurar visualização padrão"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* Aviso contextual ao visualizar apenas itens inativados */}
      {selectedStatus === 'inativo' && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-50/70 border border-[#850D2C]/20 text-xs text-[#850D2C] animate-in fade-in">
          <div className="flex items-center space-x-2">
            <EyeOff className="w-4 h-4 shrink-0 text-[#850D2C]" />
            <span>
              <strong>Visualizando apenas itens inativados:</strong> Estes produtos foram retirados da listagem principal. Clique em <em>"Reativar no cardápio"</em> para devolvê-los à venda.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedStatus('ALL')}
            className="text-xs font-semibold text-[#850D2C] hover:underline cursor-pointer shrink-0 ml-3"
          >
            Voltar aos produtos ativos
          </button>
        </div>
      )}

      {/* 5. Listagem de Produtos: Modo Grade (Cards) ou Modo Lista (Tabela) */}
      {paginatedProducts.length === 0 ? (
        <div className="rounded-2xl border border-stone-200/80 bg-[#F9F7F3]/50 py-14 px-4 text-center">
          <Package className="w-9 h-9 text-stone-300 mx-auto mb-2.5" />
          <h3 className="font-semibold text-[#35312F] text-sm">
            Nenhum produto encontrado
          </h3>
          <p className="text-xs text-stone-400 mt-0.5 max-w-sm mx-auto">
            Tente ajustar os termos de busca, mudar os filtros selecionados ou cadastrar um novo item.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-3 inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-[#850D2C] bg-rose-50 border border-[#850D2C]/20 hover:bg-rose-100 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar todos os filtros</span>
            </button>
          )}
        </div>
      ) : viewMode === 'GRID' ? (
        /* ======================= VISUALIZAÇÃO EM GRADE (CARD RETANGULAR BRANCO - ESTILO REFERÊNCIA A) ======================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedProducts.map((product) => {
            const isInactive = product.status === 'inativo';
            const isOutOfStock = product.stockQuantity <= 0;
            const isLowStock =
              product.stockQuantity > 0 &&
              product.stockQuantity <= product.minStockThreshold;
            const profit = Math.max(0, product.price - product.costPrice);
            const marginPercent =
              product.price > 0
                ? Math.round(((product.price - product.costPrice) / product.price) * 100)
                : 0;
            const isTransparentCutout =
              product.imageUrl.startsWith('data:image/png') ||
              product.imageUrl.startsWith('data:image/webp') ||
              /\.(png|webp)(\?.*)?$/i.test(product.imageUrl);

            return (
              <div
                key={product.id}
                className={`bg-white rounded-[28px] p-3.5 sm:p-4 border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between text-[#35312F] group min-h-[460px] ${
                  isInactive ? 'opacity-75 grayscale-30 bg-stone-50/50' : ''
                }`}
              >
                {/* 1. Moldura Retangular de Imagem com Preço no Canto Superior Direito (Idêntico ao 10$) */}
                <div className="relative h-60 w-full rounded-[22px] overflow-hidden bg-[#EBE7DF] flex flex-col justify-between shadow-inner">
                  {/* Categoria Badge no topo esquerdo da foto */}
                  <div className="p-3 z-10 flex items-center justify-between gap-1.5 flex-wrap pr-24">
                    <span className="bg-white/95 backdrop-blur-xs text-[#35312F] text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-2xs border border-stone-200/60">
                      {product.category}
                    </span>
                    {!isInactive && product.id === currentWeeklySpecialId && (
                      <span className="bg-[#820b28] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm inline-flex items-center space-x-1">
                        <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                        <span>Especial da Semana</span>
                      </span>
                    )}
                    {isInactive && (
                      <span className="bg-stone-800 text-stone-200 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                        Inativo
                      </span>
                    )}
                  </div>

                  {/* Valor em Cima no Canto Superior Direito (Idêntico ao 10$ da Referência) */}
                  <div className="absolute top-0 right-0 z-20 bg-white text-[#35312F] pl-4 pr-3.5 pt-1.5 pb-2 rounded-bl-[20px] flex items-center justify-center shadow-2xs">
                    <span className="text-sm sm:text-base font-black tracking-tight">
                      {product.hasSizes && product.sizes && product.sizes.length > 1
                        ? `A partir de ${formatCurrencyBRL(Math.min(...product.sizes.map((s) => s.price)))}`
                        : formatCurrencyBRL(product.price)}
                    </span>
                  </div>

                  {/* Imagem Quadrada Normal para o Catálogo de Gestão */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className={`w-full h-full object-cover ${
                        isInactive ? 'grayscale-60' : ''
                      }`}
                    />
                  </div>

                  {/* Faixa Inferior da Moldura com Status e Estoque */}
                  <div
                    className={`w-full py-1.5 px-3 text-center text-[10px] font-bold tracking-wider uppercase z-10 transition ${
                      isInactive
                        ? 'bg-stone-500 text-white'
                        : isOutOfStock
                        ? 'bg-[#850D2C] text-white'
                        : isLowStock
                        ? 'bg-[#924529] text-white'
                        : 'bg-[#858F6D] text-white'
                    }`}
                  >
                    {isInactive
                      ? `Inativo • Estoque: ${product.stockQuantity} un.`
                      : isOutOfStock
                      ? 'Esgotado • 0 un. disponíveis'
                      : isLowStock
                      ? `Repor • Restam ${product.stockQuantity} un. (mín. ${product.minStockThreshold})`
                      : `No Cardápio • ${product.stockQuantity} un. disponíveis`}
                  </div>
                </div>

                {/* 2. Informações Inferiores (Nome, Descrição, Ações Editar/Desativar e Pílulas) */}
                <div className="pt-3 pb-1 flex-1 flex flex-col justify-between space-y-2.5">
                  <div>
                    {/* Nome do Produto com largura total para evitar truncamentos desnecessários */}
                    <h3 className="font-extrabold text-[#35312F] text-base leading-tight">
                      {product.name}
                    </h3>

                    <p className="text-[11px] text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                      {product.description || 'Preparo artesanal com insumos selecionados.'}
                    </p>

                    {/* Ações "Editar", "Especial da Semana" e "Desativar" com design suave e harmonioso */}
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      {isInactive ? (
                        <button
                          type="button"
                          onClick={() => onRestoreProduct(product.id)}
                          className="h-6.5 px-3 rounded-full text-[11px] font-medium bg-[#858F6D]/15 hover:bg-[#858F6D]/25 text-[#4c543c] border border-[#858F6D]/20 inline-flex items-center space-x-1.5 transition cursor-pointer"
                          title="Reativar produto no cardápio"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Reativar no cardápio</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(product)}
                            className="h-6.5 px-3 rounded-full text-[11px] font-medium bg-[#F5F3EF] hover:bg-[#EDE9E1] text-[#35312F] hover:text-[#850D2C] border border-stone-200/50 inline-flex items-center space-x-1.5 transition cursor-pointer"
                            title="Editar preço, foto ou parâmetros do produto"
                          >
                            <Edit2 className="w-2.5 h-2.5 text-stone-400" />
                            <span>Editar</span>
                          </button>
                          {(product.isCombo || product.category === 'Combos & Brunch') && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenComboBannerUpload(product.id)}
                                className="h-6.5 px-3 rounded-full text-[11px] font-medium bg-[#F5F3EF] hover:bg-[#820b28] text-[#35312F] hover:text-white border border-stone-200/70 hover:border-[#820b28] inline-flex items-center space-x-1 transition cursor-pointer"
                                title="Enviar imagem horizontal 16:9 (1280 × 720 px ou 1920 × 1080 px) para o carrossel de combos"
                              >
                                <ImageIcon className="w-2.5 h-2.5" />
                                <span>
                                  {comboBannersVersion >= 0 && hasCustomComboBanner(product)
                                    ? 'Trocar Banner'
                                    : 'Banner Carrossel'}
                                </span>
                              </button>
                              {comboBannersVersion >= 0 && hasCustomComboBanner(product) && (
                                <button
                                  type="button"
                                  onClick={() => handleClearComboBanner(product.id)}
                                  className="h-6.5 px-2.5 rounded-full text-[11px] font-medium bg-rose-50 hover:bg-rose-100 text-[#820b28] border border-rose-200 inline-flex items-center space-x-1 transition cursor-pointer"
                                  title="Remover banner personalizado do carrossel"
                                >
                                  <X className="w-2.5 h-2.5" />
                                  <span>Remover Banner</span>
                                </button>
                              )}
                            </>
                          )}
                          {product.id === currentWeeklySpecialId ? (
                            <>
                              <span
                                className="h-6.5 px-3 rounded-full text-[11px] font-bold bg-amber-100 text-[#820b28] border border-amber-300 inline-flex items-center space-x-1 shadow-2xs"
                                title="Este item está ativo como Especial da Semana no cardápio"
                              >
                                <Star className="w-2.5 h-2.5 fill-[#820b28] text-[#820b28]" />
                                <span>Especial da Semana</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => bannerFileInputRef.current?.click()}
                                className="h-6.5 px-3 rounded-full text-[11px] font-medium bg-[#F5F3EF] hover:bg-[#820b28] text-[#35312F] hover:text-white border border-stone-200/70 hover:border-[#820b28] inline-flex items-center space-x-1 transition cursor-pointer"
                                title="Enviar imagem de fundo para o banner do Especial da Semana"
                              >
                                <ImageIcon className="w-2.5 h-2.5" />
                                <span>{bannerBgUrl ? 'Trocar Fundo' : 'Fundo do Banner'}</span>
                              </button>
                              {bannerBgUrl && (
                                <button
                                  type="button"
                                  onClick={handleClearBannerBg}
                                  className="h-6.5 px-2.5 rounded-full text-[11px] font-medium bg-rose-50 hover:bg-rose-100 text-[#820b28] border border-rose-200 inline-flex items-center space-x-1 transition cursor-pointer"
                                  title="Restaurar banner padrão do Aroma"
                                >
                                  <X className="w-2.5 h-2.5" />
                                  <span>Restaurar padrão</span>
                                </button>
                              )}
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onUpdateProduct(product.id, { isWeeklySpecial: true })}
                              className="h-6.5 px-3 rounded-full text-[11px] font-medium bg-amber-50 hover:bg-[#820b28] text-[#924529] hover:text-white border border-amber-200/80 hover:border-[#820b28] inline-flex items-center space-x-1 transition cursor-pointer"
                              title="Definir este item como Especial da Semana no topo do cardápio"
                            >
                              <Star className="w-2.5 h-2.5" />
                              <span>Especial da Semana</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            className="h-6.5 px-2.5 rounded-full text-[11px] font-medium text-stone-400 hover:text-[#850D2C] hover:bg-rose-50/70 transition cursor-pointer inline-flex items-center space-x-1"
                            title="Desativar do cardápio"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            <span>Desativar</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Pílulas Inferiores com Métricas (Ingredientes / Estoque / Custo / Margem) */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-100">
                    <span className="px-2.5 py-1 rounded-lg bg-[#EFECE6] text-[#35312F] text-[10px] font-semibold">
                      {product.category}
                      {product.subcategory ? ` • ${product.subcategory}` : ''}
                    </span>
                    {product.hasSizes && product.sizes && product.sizes.length > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-[#924529] border border-amber-200/60 text-[10px] font-semibold">
                        Tamanhos: {product.sizes.map((s) => s.name.split(' ')[0]).join(', ')}
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
                        isOutOfStock
                          ? 'bg-rose-100 text-[#850D2C]'
                          : isLowStock
                          ? 'bg-amber-100 text-[#924529]'
                          : 'bg-[#EFECE6] text-[#35312F]'
                      }`}
                    >
                      Estoque: {product.stockQuantity} un.
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#EFECE6] text-stone-600 text-[10px] font-semibold">
                      Custo: {formatCurrencyBRL(product.costPrice)}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#858F6D]/15 text-[#4c543c] text-[10px] font-semibold">
                      Margem: {marginPercent}% ({formatCurrencyBRL(profit)})
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ======================= VISUALIZAÇÃO EM LISTA (TABELA PADRONIZADA) ======================= */
        <div className="rounded-2xl border border-stone-200/80 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F9F7F3] border-b border-stone-200/80 text-stone-600 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4 font-semibold text-stone-600">Produto</th>
                  <th className="py-3 px-4 font-semibold text-stone-600">Categoria</th>
                  <th className="py-3 px-4 font-semibold text-stone-600">Preço Venda</th>
                  <th className="py-3 px-4 font-semibold text-stone-600">Custo / Margem</th>
                  <th className="py-3 px-4 font-semibold text-stone-600">Estoque</th>
                  <th className="py-3 px-4 font-semibold text-stone-600">Status</th>
                  <th className="py-3 px-4 text-right font-semibold text-stone-600">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {paginatedProducts.map((product) => {
                  const isInactive = product.status === 'inativo';
                  const isOutOfStock = product.stockQuantity <= 0;
                  const isLowStock =
                    product.stockQuantity > 0 &&
                    product.stockQuantity <= product.minStockThreshold;
                  const marginPercent =
                    product.price > 0
                      ? Math.round(((product.price - product.costPrice) / product.price) * 100)
                      : 0;

                  return (
                    <tr
                      key={product.id}
                      className={`transition-colors duration-150 hover:bg-[#F9F7F3]/70 ${
                        isInactive ? 'opacity-70 bg-stone-50/40' : ''
                      }`}
                    >
                      <td className="py-2.5 px-4 align-middle">
                        <div className="flex items-center space-x-3">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className={`w-9 h-9 rounded-xl object-cover shrink-0 border border-stone-200/80 shadow-2xs ${
                              isInactive ? 'grayscale-60' : ''
                            }`}
                            loading="lazy"
                          />
                          <div className="min-w-0">
                            <span className="font-semibold text-[#35312F] block text-xs truncate max-w-[220px]">
                              {product.name}
                            </span>
                            <span className="text-[11px] text-stone-400 font-normal block truncate max-w-[240px]">
                              {product.description}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-4 align-middle">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-medium">
                          {product.category}
                        </span>
                        {product.subcategory && (
                          <span className="block text-[10px] text-stone-400 font-medium mt-0.5 pl-1">
                            {product.subcategory}
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-4 align-middle font-bold text-[#850D2C] text-xs">
                        {formatCurrencyBRL(product.price)}
                      </td>

                      <td className="py-2.5 px-4 align-middle">
                        <div className="text-xs text-stone-600">
                          {formatCurrencyBRL(product.costPrice)}{' '}
                          <span className="text-[10px] font-semibold text-[#4c543c] bg-[#858F6D]/15 px-1.5 py-0.2 rounded-full ml-1">
                            {marginPercent}%
                          </span>
                        </div>
                      </td>

                      <td className="py-2.5 px-4 align-middle">
                        <span
                          className={`font-semibold text-xs ${
                            isOutOfStock
                              ? 'text-[#850D2C]'
                              : isLowStock
                              ? 'text-[#924529]'
                              : 'text-[#35312F]'
                          }`}
                        >
                          {product.stockQuantity} un.
                        </span>
                      </td>

                      <td className="py-2.5 px-4 align-middle">
                        {isInactive ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-[#850D2C] border border-[#850D2C]/20">
                            <EyeOff className="w-3 h-3 text-[#850D2C]" />
                            <span>Inativo</span>
                          </span>
                        ) : isOutOfStock ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-[#850D2C] border border-[#850D2C]/20">
                            <ArrowDownCircle className="w-3 h-3 text-[#850D2C]" />
                            <span>Esgotado</span>
                          </span>
                        ) : isLowStock ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-[#924529] border border-[#924529]/20">
                            <AlertTriangle className="w-3 h-3 text-[#924529]" />
                            <span>Repor</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#858F6D]/10 text-[#4c543c] border border-[#858F6D]/20">
                            <CheckCircle className="w-3 h-3 text-[#858F6D]" />
                            <span>Ativo</span>
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-4 text-right align-middle">
                        {isInactive ? (
                          <button
                            type="button"
                            onClick={() => onRestoreProduct(product.id)}
                            className="inline-flex items-center space-x-1 h-7 px-2.5 bg-[#858F6D] hover:bg-[#6e7759] text-white rounded-lg text-xs font-medium transition cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reativar</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center space-x-1.5">
                            {product.id === currentWeeklySpecialId ? (
                              <span
                                className="h-7 px-2.5 bg-amber-100 text-[#820b28] rounded-lg text-xs font-bold border border-amber-300 inline-flex items-center space-x-1 shadow-2xs"
                                title="Ativo como Especial da Semana"
                              >
                                <Star className="w-3 h-3 fill-[#820b28] text-[#820b28]" />
                                <span>Especial</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onUpdateProduct(product.id, { isWeeklySpecial: true })}
                                className="h-7 px-2.5 bg-amber-50 hover:bg-[#820b28] text-[#924529] hover:text-white rounded-lg text-xs font-medium border border-amber-200 hover:border-[#820b28] transition inline-flex items-center space-x-1 shadow-2xs cursor-pointer"
                                title="Definir como Especial da Semana"
                              >
                                <Star className="w-3 h-3" />
                                <span>Especial</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(product)}
                              className="h-7 px-2.5 bg-white hover:bg-stone-50 text-[#35312F] rounded-lg text-xs font-medium border border-stone-200 transition inline-flex items-center space-x-1 shadow-2xs cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3 text-[#924529]" />
                              <span>Editar</span>
                            </button>
                            {(product.isCombo || product.category === 'Combos & Brunch') && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenComboBannerUpload(product.id)}
                                  className="h-7 px-2.5 bg-white hover:bg-[#820b28] text-[#35312F] hover:text-white rounded-lg text-xs font-medium border border-stone-200 hover:border-[#820b28] transition inline-flex items-center space-x-1 shadow-2xs cursor-pointer"
                                  title="Enviar imagem horizontal 16:9 (1280 × 720 px ou 1920 × 1080 px) para o carrossel de combos"
                                >
                                  <ImageIcon className="w-3 h-3" />
                                  <span>
                                    {comboBannersVersion >= 0 && hasCustomComboBanner(product)
                                      ? 'Trocar Banner'
                                      : 'Banner Carrossel'}
                                  </span>
                                </button>
                                {comboBannersVersion >= 0 && hasCustomComboBanner(product) && (
                                  <button
                                    type="button"
                                    onClick={() => handleClearComboBanner(product.id)}
                                    className="h-7 px-2 bg-rose-50 hover:bg-rose-100 text-[#820b28] rounded-lg text-xs font-medium border border-rose-200 transition inline-flex items-center space-x-1 cursor-pointer"
                                    title="Remover banner personalizado do carrossel"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => setProductToDelete(product)}
                              className="h-7 px-2 bg-white hover:bg-rose-50 text-stone-400 hover:text-[#850D2C] rounded-lg text-xs border border-stone-200 transition cursor-pointer"
                              title="Desativar produto"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Rodapé com Paginação e Seletor de Quantidade por Página (Idêntico ao Estoque) */}
      <div className="p-3 bg-[#F9F7F3] rounded-2xl border border-stone-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-stone-500 px-4">
        <div>
          <span>
            Exibindo{' '}
            <strong className="text-[#35312F] font-semibold">
              {sortedProducts.length === 0 ? 0 : startIndex + 1}–{endIndex}
            </strong>{' '}
            de <strong className="text-[#35312F] font-semibold">{sortedProducts.length}</strong> produtos
            {filteredProducts.length !== totalCount && (
              <span className="text-stone-400"> (filtrados de {totalCount})</span>
            )}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-stone-500">
            <span className="text-[11px]">Itens:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="h-7 rounded-lg border border-stone-200 bg-white px-2 text-xs text-[#35312F] font-medium focus:ring-1 focus:ring-[#850D2C] focus:outline-none cursor-pointer"
              title="Quantidade de produtos por página"
            >
              <option value={6}>6</option>
              <option value={9}>9</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
          </div>

          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="h-7 w-7 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              title="Página anterior"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              if (
                pageNum === 1 ||
                pageNum === totalPages ||
                (pageNum >= safePage - 1 && pageNum <= safePage + 1)
              ) {
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-7 min-w-7 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      safePage === pageNum
                        ? 'bg-[#850D2C] text-white shadow-2xs'
                        : 'bg-white hover:bg-stone-50 border border-stone-200 text-stone-600'
                    }`}
                    title={`Ir para página ${pageNum}`}
                  >
                    {pageNum}
                  </button>
                );
              }
              if (pageNum === safePage - 2 || pageNum === safePage + 2) {
                return (
                  <span key={pageNum} className="px-1 text-stone-400">
                    ...
                  </span>
                );
              }
              return null;
            })}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="h-7 w-7 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              title="Próxima página"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Input invisível para upload de imagem de fundo do banner Especial da Semana */}
      <input
        ref={bannerFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleBannerFileChange}
        className="hidden"
      />

      {/* Input invisível para upload de banner horizontal por combo */}
      <input
        ref={comboBannerInputRef}
        type="file"
        accept="image/*"
        onChange={handleComboBannerFileChange}
        className="hidden"
      />

      {/* Modal de Criação / Edição de Produto Normal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProduct}
        productToEdit={editingProduct}
        categories={categories}
        onCreateCategory={handleCreateCategory}
      />

      {/* Modal Dedicado de Criação / Edição de Combos */}
      <ComboBuilderModal
        isOpen={isComboModalOpen}
        onClose={() => {
          setIsComboModalOpen(false);
          setComboToEdit(null);
        }}
        products={products}
        onSaveCombo={handleSaveCombo}
        comboToEdit={comboToEdit}
      />

      {/* Modal de Gerenciamento de Categorias e Subcategorias */}
      <CategoryManagerModal
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        products={products}
        categories={categories}
        onCreateCategory={handleCreateCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
        onCreateSubcategory={handleCreateSubcategory}
        onRenameSubcategory={handleRenameSubcategory}
        onDeleteSubcategory={handleDeleteSubcategory}
      />

      {/* Modal de Confirmação: Exclusão Lógica (Desativação Segura) */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-stone-200 p-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center space-x-3 pb-3 border-b border-stone-100">
              <div className="w-10 h-10 rounded-2xl bg-[#850D2C]/10 text-[#850D2C] flex items-center justify-center shrink-0 border border-[#850D2C]/20">
                <EyeOff className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#35312F]">
                  Desativar produto do cardápio?
                </h3>
                <span className="text-xs text-stone-400">
                  Exclusão lógica com preservação de histórico
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center space-x-3 p-2.5 bg-stone-50 rounded-2xl border border-stone-200/80">
              <img
                src={productToDelete.imageUrl}
                alt={productToDelete.name}
                className="w-11 h-11 rounded-xl object-cover border border-stone-200 shrink-0"
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#35312F] block truncate">
                  {productToDelete.name}
                </span>
                <span className="text-[11px] text-stone-500">
                  {productToDelete.category} • {formatCurrencyBRL(productToDelete.price)}
                </span>
              </div>
            </div>

            <div className="mt-3.5 p-3 bg-[#F9F7F3] border border-stone-200/80 rounded-xl space-y-1 text-[11px] text-stone-600">
              <div className="flex items-center space-x-1.5 font-semibold text-[#35312F]">
                <Info className="w-3.5 h-3.5 text-[#850D2C]" />
                <span>Preservação de integridade dos dados:</span>
              </div>
              <p className="leading-relaxed">
                O item terá seu status alterado para <strong>inativo</strong>, deixando de aparecer no cardápio do cliente sem apagar registros de pedidos e relatórios financeiros anteriores.
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-end space-x-2.5">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-[#35312F] rounded-xl hover:bg-stone-100 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmSoftDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#850D2C] hover:bg-[#6e0a24] rounded-xl shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Desativando...' : 'Confirmar Desativação'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
