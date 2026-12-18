import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Boxes,
  Building2,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CircleGauge,
  ClipboardList,
  Clock3,
  Eye,
  EyeOff,
  HardHat,
  IdCard,
  ImagePlus,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Maximize2,
  Menu,
  PackageCheck,
  Phone,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  ToolCase,
  Trash2,
  Upload,
  UserRound,
  Users,
  Warehouse,
  Wrench,
  X,
} from "lucide-react";

type Page = "dashboard" | "inventory" | "dispatch" | "projects" | "responsibles" | "movements";
type AuthStatus = "checking" | "authenticated" | "unauthenticated";
type AuthenticatedUser = { id?: number | string; usuario: string; rol?: string };
type AuthApiResponse = {
  token?: string;
  usuario?: AuthenticatedUser;
  error?: string;
};
type AssetPhoto = {
  id: string;
  url: string;
  description: string;
  kind: string;
};
type Asset = {
  id: string;
  databaseId?: number;
  name: string;
  category: string;
  brand: string;
  model: string;
  serial: string;
  acquired: string;
  location: string;
  status: "Disponible" | "En uso" | "Mantenimiento" | "Retirada";
  photos: AssetPhoto[];
};
type Project = {
  id: string;
  name: string;
  status: "Activa" | "Finalizada";
  responsibleId: string | null;
};
type ProjectFormValues = { name: string; responsibleId: string };
type ApiProject = {
  id: number | string;
  nombre: string;
  activo: boolean;
  responsable_id: number | string | null;
};
type Responsible = {
  id: number;
  name: string;
  identification: string;
  role: string;
  phone: string;
  project: string;
  status: "Activo" | "Inactivo";
};
type ApiResponsible = {
  id: number;
  nombre_completo: string;
  identificacion: string | null;
  cargo: string | null;
  telefono: string | null;
  correo: string | null;
  activo: boolean;
  proyecto_id: number | null;
  proyecto: string | null;
};
type MovementDetails = {
  deliveredBy: string;
  receivedBy: string;
  movementDate: string;
  observations: string;
  accessoriesVerified: boolean;
};
type Movement = {
  id: number;
  date: string;
  occurredAt?: string;
  type:
    | "Entrada a bodega"
    | "Despacho a obra"
    | "Devolución a bodega"
    | "Traslado entre obras"
    | "Préstamo"
    | "Devolución"
    | "Traslado"
    | "Mantenimiento"
    | "Cambio de estado";
  assetId: string;
  assetName: string;
  origin: string;
  destination: string;
  deliveredBy: string;
  receivedBy: string;
  observations: string;
  accessoriesVerified: boolean;
};
type PhotoUpload = { file: File; description: string; kind: string };
type ApiPhoto = { id: number | string; url: string; kind: string; description: string };
type ApiMovement = {
  id: number;
  type: Movement["type"];
  date: string;
  toolId: number;
  tool: string;
  code: string;
  origin: string;
  destination: string;
  deliveredBy: string;
  receivedBy: string;
  notes: string | null;
};
type ApiMovementsResponse = { movements: ApiMovement[] };
type ApiPhotosResponse = { photos: ApiPhoto[] };
type InventorySummaryRow = {
  categoria_id: number | null;
  herramienta: string;
  categoria: string | null;
  totalEmpresa: number;
  enBodega: number;
  enObras: number;
};
type InventoryGroup = {
  name: string;
  category: string;
  categoryId: number | null;
  total: number;
  warehouse: number;
  sites: number;
};
type InventoryUnit = {
  id: number;
  codigo: string;
  marca: string | null;
  modelo: string | null;
  serial: string | null;
  fecha_adquisicion: string | null;
  ubicacion_actual: string;
  estado: string;
  tiene_hoja_vida: boolean;
};
type AssetSheetInput = {
  marca: string;
  modelo: string;
  numero_serie: string;
  fecha_adquisicion: string;
};
type InventoryUnitDetailData = {
  id: number;
  codigo_inventario: string;
  nombre: string;
  marca: string | null;
  modelo: string | null;
  serial: string | null;
  fecha_adquisicion: string | null;
  estado: string;
  categoria: string | null;
  ubicacion: string;
};
type InventoryUnitsResponse = {
  herramienta: string;
  categoria: string | null;
  totalUnidades: number;
  unidades: InventoryUnit[];
};
type InventoryCategoryOption = { id: number; name: string };

const navItems = [
  { id: "dashboard" as Page, label: "Dashboard", icon: LayoutDashboard },
  { id: "inventory" as Page, label: "Inventario", icon: Boxes },
  { id: "dispatch" as Page, label: "Despachos", icon: PackageCheck },
  { id: "projects" as Page, label: "Obras", icon: Building2 },
  { id: "responsibles" as Page, label: "Responsables", icon: Users },
  { id: "movements" as Page, label: "Historial", icon: Clock3 },
];

function Badge({
  children,
  tone = "blue",
}: {
  children: React.ReactNode;
  tone?: "blue" | "green" | "amber" | "gray" | "violet";
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Button({
  children,
  variant = "primary",
  onClick,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`btn btn-${variant}`}>
      {children}
    </button>
  );
}

function Modal({
  title,
  subtitle,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? "modal-wide" : ""}`}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function movementTone(type: Movement["type"]) {
  if (type === "Despacho a obra" || type === "Préstamo") return "blue";
  if (type === "Devolución a bodega" || type === "Devolución") return "green";
  if (type === "Traslado entre obras" || type === "Traslado") return "violet";
  if (type === "Mantenimiento") return "amber";
  return "gray";
}

function mapApiPhoto(photo: ApiPhoto): AssetPhoto {
  const photoUrl = new URL(photo.url, window.location.origin);

  return {
    id: String(photo.id),
    url: `${photoUrl.pathname}${photoUrl.search}${photoUrl.hash}`,
    description: photo.description,
    kind: photo.kind,
  };
}

function uppercaseToolValue(value: string) {
  return value.toLocaleUpperCase("es");
}

async function readOptionalJson<T>(response: Response): Promise<T | undefined> {
  const body = await response.text();
  if (!body.trim()) return undefined;

  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(`El servidor devolvió una respuesta no válida (${response.status}).`);
  }
}

const AUTH_TOKEN_KEY = "rh-tools-auth-token";
const AUTH_UNAUTHORIZED_EVENT = "rh-tools:unauthorized";

async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(input, { ...init, headers });
  if (response.status === 401 && token) {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
  }

  return response;
}

function mapApiProject(project: ApiProject): Project {
  return {
    id: String(project.id),
    name: project.nombre,
    status: project.activo ? "Activa" : "Finalizada",
    responsibleId:
      project.responsable_id === null ? null : String(project.responsable_id),
  };
}

function mapApiMovement(movement: ApiMovement): Movement {
  return {
    id: movement.id,
    date: movement.date.slice(0, 10),
    occurredAt: movement.date,
    type: movement.type,
    assetId: movement.code,
    assetName: movement.tool,
    origin: movement.origin,
    destination: movement.destination,
    deliveredBy: movement.deliveredBy,
    receivedBy: movement.receivedBy,
    observations: movement.notes ?? "",
    accessoriesVerified: false,
  };
}

function formatMovementTimestamp(value?: string) {
  if (!value) return "Sin movimientos";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";

  const now = new Date();
  const time = date.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (date.toDateString() === now.toDateString()) return `Hoy, ${time}`;

  const dateLabel = date.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" as const } : {}),
  });
  return `${dateLabel.replace(/\.$/, "")}, ${time}`;
}

function LoginScreen({
  authError,
  onAuthenticated,
  onClearAuthError,
}: {
  authError: string;
  onAuthenticated: (user: AuthenticatedUser) => void;
  onClearAuthError: () => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  return (
    <main className="grid min-h-dvh items-center bg-[#eaf1fb] bg-[radial-gradient(ellipse_at_top,#d7e7ff,transparent_72%)] px-4 py-8 sm:px-6 sm:py-12">
      <section
        aria-labelledby="rh-login-title"
        className="mx-auto w-full max-w-[550px] rounded-3xl border border-[#d6e2f2] bg-white px-5 py-7 shadow-[0_20px_56px_-24px_#1a3f7752] sm:p-10"
      >
        <div className="mb-6 grid size-[60px] place-items-center rounded-2xl bg-[#e8f0fd] text-[#155bc3]">
          <LockKeyhole size={26} aria-hidden="true" />
        </div>
        <h1
          id="rh-login-title"
          ref={headingRef}
          tabIndex={-1}
          className="text-[36px] leading-tight font-bold tracking-tight text-[#13243f]"
        >
          Iniciar sesión
        </h1>
        <p className="mt-3 text-lg leading-[1.5] text-[#4e5f76] sm:text-xl">
          Ingresa tus credenciales para acceder al sistema.
        </p>

        <form
          className="mt-8 space-y-5"
          aria-busy={submitting}
          onSubmit={async (event) => {
            event.preventDefault();
            if (submitting) return;

            setSubmitting(true);
            setLoginError("");
            onClearAuthError();
            try {
              const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ usuario: username.trim(), password }),
              });
              const data = await readOptionalJson<AuthApiResponse>(response);

              if (!response.ok) {
                throw new Error(data?.error || `No se pudo iniciar sesión (${response.status}).`);
              }
              if (
                typeof data?.token !== "string" ||
                !data.token.trim() ||
                typeof data.usuario?.usuario !== "string" ||
                !data.usuario.usuario.trim()
              ) {
                throw new Error("La respuesta del servidor no contiene el token y el usuario.");
              }

              sessionStorage.setItem(AUTH_TOKEN_KEY, data.token);
              onAuthenticated(data.usuario);
            } catch (error) {
              setLoginError(
                error instanceof TypeError
                  ? "No se pudo conectar con el servidor de autenticación."
                  : error instanceof Error
                    ? error.message
                    : "No se pudo iniciar sesión.",
              );
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <div>
            <label
              htmlFor="rh-login-username"
              className="mb-2 block text-lg leading-6 font-bold text-[#13243f]"
            >
              Usuario
            </label>
            <div className="relative">
              <UserRound
                size={20}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-[#586981]"
              />
              <input
                id="rh-login-username"
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setLoginError("");
                  onClearAuthError();
                }}
                placeholder="Ingresa tu usuario"
                className="min-h-[58px] w-full rounded-xl border border-[#cbd6e5] bg-white py-3.5 pr-4 pl-12 text-base text-[#13243f] placeholder:text-[#8492a6] focus:border-[#155bc3] focus:ring-4 focus:ring-[#155bc3]/15 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="rh-login-password"
              className="mb-2 block text-lg leading-6 font-bold text-[#13243f]"
            >
              Contraseña
            </label>
            <div className="relative">
              <LockKeyhole
                size={20}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-[#586981]"
              />
              <input
                id="rh-login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setLoginError("");
                  onClearAuthError();
                }}
                placeholder="Ingresa tu contraseña"
                className="min-h-[58px] w-full rounded-xl border border-[#cbd6e5] bg-white py-3.5 pr-14 pl-12 text-base text-[#13243f] placeholder:text-[#8492a6] focus:border-[#155bc3] focus:ring-4 focus:ring-[#155bc3]/15 focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-md text-[#4e5f76] hover:bg-[#edf2fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155bc3]"
              >
                {showPassword ? (
                  <EyeOff size={19} aria-hidden="true" />
                ) : (
                  <Eye size={19} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          {(loginError || authError) && (
            <p
              role="alert"
              className="rounded-lg bg-[#fff1ef] px-3 py-2 text-sm text-[#9b251b]"
            >
              {loginError || authError}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-[#155bc3] px-4 text-lg font-bold text-white hover:bg-[#104b9f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155bc3] disabled:opacity-70"
          >
            {submitting ? "Iniciando sesión..." : "Iniciar sesión"}
            {!submitting && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function App() {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [authUser, setAuthUser] = useState<AuthenticatedUser | null>(null);
  const [authError, setAuthError] = useState("");
  const [page, setPage] = useState<Page>("dashboard");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsError, setProjectsError] = useState("");
  const [responsibles, setResponsibles] = useState<Responsible[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [movementsLoading, setMovementsLoading] = useState(true);
  const [movementsError, setMovementsError] = useState("");
  const [movementSaving, setMovementSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [grouped, setGrouped] = useState<InventoryGroup[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventoryError, setInventoryError] = useState("");
  const [inventoryRefresh, setInventoryRefresh] = useState(0);
  const [selectedType, setSelectedType] = useState<InventoryGroup | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [flow, setFlow] = useState<
    "dispatch" | "return" | "transfer" | "newAsset" | "newProject" | null
  >(null);
  const [flowProject, setFlowProject] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY);

    if (!token) {
      setAuthStatus("unauthenticated");
      return () => {
        active = false;
      };
    }

    const verifySession = async () => {
      try {
        const response = await apiFetch("/api/auth/me", { cache: "no-store" });
        const data = await readOptionalJson<AuthApiResponse>(response);
        if (!response.ok) {
          throw new Error(data?.error || `No se pudo verificar la sesión (${response.status}).`);
        }
        if (typeof data?.usuario?.usuario !== "string" || !data.usuario.usuario.trim()) {
          throw new Error("La respuesta del servidor no contiene los datos del usuario.");
        }

        if (active) {
          setAuthUser(data.usuario);
          setAuthStatus("authenticated");
          setAuthError("");
        }
      } catch (error) {
        if (!active) return;
        setAuthUser(null);
        setAuthStatus("unauthenticated");
        setAuthError(
          error instanceof Error
            ? error.message
            : "No se pudo verificar la sesión con el servidor.",
        );
      }
    };

    void verifySession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuthUser(null);
      setAuthStatus("unauthenticated");
      setAuthError("La sesión expiró o la cuenta fue desactivada. Inicia sesión nuevamente.");
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  useEffect(() => {
    const uppercaseInput = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (!target.classList.contains("uppercase-input")) return;

      const uppercaseValue = target.value.toUpperCase();
      if (target.value === uppercaseValue) return;

      const start = target.selectionStart;
      const end = target.selectionEnd;
      target.value = uppercaseValue;
      if (start !== null && end !== null) {
        target.setSelectionRange(start, end);
      }
    };

    document.addEventListener("input", uppercaseInput, true);
    return () => document.removeEventListener("input", uppercaseInput, true);
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const controller = new AbortController();

    const loadMovements = async () => {
      setMovementsLoading(true);
      setMovementsError("");
      try {
        const response = await apiFetch("/api/movimientos", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await readOptionalJson<ApiMovementsResponse & { error?: string }>(
          response,
        );

        if (!response.ok) {
          throw new Error(
            data?.error || `No se pudo cargar el historial (${response.status}).`,
          );
        }
        if (!Array.isArray(data?.movements)) {
          throw new Error("La respuesta del servidor no contiene el historial de movimientos.");
        }

        setMovements(data.movements.map(mapApiMovement));
      } catch (loadError) {
        if (controller.signal.aborted) return;
        console.error("Error cargando el historial de movimientos:", loadError);
        setMovementsError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar el historial de movimientos.",
        );
      } finally {
        if (!controller.signal.aborted) setMovementsLoading(false);
      }
    };

    void loadMovements();
    return () => controller.abort();
  }, [authStatus]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const controller = new AbortController();

    const loadResponsibles = async () => {
      try {
        const response = await apiFetch("/api/responsables", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await readOptionalJson<
          { responsables?: ApiResponsible[]; error?: string }
        >(response);

        if (!response.ok) {
          throw new Error(
            data?.error || `No se pudieron cargar los responsables (${response.status}).`,
          );
        }
        if (!Array.isArray(data?.responsables)) {
          throw new Error("La respuesta del servidor no contiene la lista de responsables.");
        }

        setResponsibles(
          data.responsables.map((person) => ({
            id: person.id,
            name: person.nombre_completo,
            identification: person.identificacion ?? "",
            role: person.cargo ?? "",
            phone: person.telefono ?? "",
            project: person.proyecto ?? "",
            status: person.activo ? "Activo" : "Inactivo",
          })),
        );
      } catch (loadError) {
        if (controller.signal.aborted) return;
        console.error(loadError);
      }
    };

    void loadResponsibles();
    return () => controller.abort();
  }, [authStatus]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const controller = new AbortController();

    const loadProjects = async () => {
      setProjectsError("");
      try {
        const response = await apiFetch("/api/proyectos", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await readOptionalJson<{ obras?: ApiProject[]; error?: string }>(
          response,
        );

        if (!response.ok) {
          throw new Error(data?.error || `No se pudieron cargar las obras (${response.status}).`);
        }
        if (!Array.isArray(data?.obras)) {
          throw new Error("La respuesta del servidor no contiene la lista de obras.");
        }

        setProjects(data.obras.map(mapApiProject));
      } catch (loadError) {
        if (controller.signal.aborted) return;
        console.error("Error cargando obras:", loadError);
        setProjectsError(
          loadError instanceof Error ? loadError.message : "No se pudieron cargar las obras.",
        );
      }
    };

    void loadProjects();
    return () => controller.abort();
  }, [authStatus]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const controller = new AbortController();

    const loadAssets = async () => {
      try {
        const response = await apiFetch("/api/herramientas", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = (await readOptionalJson<
          | Array<{
              id: number;
              codigo_inventario: string;
              nombre: string;
              marca: string | null;
              modelo: string | null;
              serial: string | null;
              estado: string;
              categoria: string | null;
              ubicacion: string;
            }>
          | { error?: string }
        >(response));

        if (!response.ok) {
          const errorData =
            data && !Array.isArray(data) ? data.error : undefined;
          throw new Error(
            errorData || `No se pudieron cargar las herramientas (${response.status}).`,
          );
        }
        if (!Array.isArray(data)) {
          throw new Error("La respuesta del servidor no contiene la lista de herramientas.");
        }

        setAssets(
          data.map((unit) => ({
            id: unit.codigo_inventario,
            databaseId: unit.id,
            name: unit.nombre,
            category: unit.categoria ?? "Sin categoría",
            brand: unit.marca ?? "Sin marca",
            model: unit.modelo ?? "Sin modelo",
            serial: unit.serial ?? "Sin serial",
            acquired: "",
            location: unit.ubicacion,
            status:
              unit.estado === "disponible"
                ? "Disponible"
                : unit.estado === "asignada"
                  ? "En uso"
                  : unit.estado === "mantenimiento"
                    ? "Mantenimiento"
                    : "Retirada",
            photos: [],
          })),
        );
      } catch (loadError) {
        if (controller.signal.aborted) return;
        console.error("Error cargando herramientas:", loadError);
      }
    };

    void loadAssets();
    return () => controller.abort();
  }, [authStatus]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setInventoryLoading(true);
      setInventoryError("");

      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("q", search.trim());
        if (category !== "Todas") params.set("categoria", category);

        const query = params.toString();
        const response = await apiFetch(
          `/api/herramientas/resumen${query ? `?${query}` : ""}`,
          { signal: controller.signal, cache: "no-store" },
        );
        const data = (await response.json()) as {
          error?: string;
          herramientas?: InventorySummaryRow[];
        };

        if (!response.ok) {
          throw new Error(data.error || `Error al cargar el inventario (${response.status}).`);
        }
        if (!Array.isArray(data.herramientas)) {
          throw new Error("La respuesta del servidor no contiene la lista de herramientas.");
        }

        setGrouped(
          data.herramientas.map((item) => ({
            name: item.herramienta,
            category: item.categoria ?? "Sin categoría",
            categoryId: item.categoria_id ?? null,
            total: item.totalEmpresa,
            warehouse: item.enBodega,
            sites: item.enObras,
          })),
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        setInventoryError(
          error instanceof Error ? error.message : "Ocurrió un error inesperado.",
        );
      } finally {
        if (!controller.signal.aborted) setInventoryLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, category, inventoryRefresh, authStatus]);

  const inventoryCategories = Array.from(
    grouped.reduce((categories, group) => {
      if (group.categoryId !== null) categories.set(group.categoryId, group.category);
      return categories;
    }, new Map<number, string>()),
    ([id, name]) => ({ id, name }),
  );

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  const go = (next: Page) => {
    setPage(next);
    setSelectedType(null);
    setSelectedUnitId(null);
    setSelectedProject(null);
    setSearch("");
    setMobileNav(false);
  };

  const openFlow = (type: typeof flow, project = "") => {
    setFlow(type);
    setFlowProject(project);
    setDestination("");
    setSelectedIds([]);
  };

  const sourceAssets = assets.filter((a) => {
    if (flow === "dispatch") return a.location === "Bodega principal" && a.status === "Disponible";
    if (flow === "return" || flow === "transfer") return a.location === flowProject;
    return false;
  });

  const toggleAsset = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const confirmMovement = async (details: MovementDetails) => {
    if (!selectedIds.length || !flow || movementSaving) return;

    const moved = assets.filter((asset) => selectedIds.includes(asset.id));
    if (moved.some((asset) => asset.databaseId === undefined)) {
      notify("No se pudo registrar el movimiento: falta el identificador de una herramienta.");
      return;
    }

    const target = flow === "return" ? "Bodega principal" : destination;
    const origin = flow === "dispatch" ? "Bodega principal" : flowProject;
    const type: "prestamo" | "devolucion" | "traslado" =
      flow === "dispatch"
        ? "prestamo"
        : flow === "return"
          ? "devolucion"
          : "traslado";
    const originProject = projects.find((project) => project.name === origin);
    const destinationProject = projects.find((project) => project.name === target);
    const deliveredBy = responsibles.find((person) => person.name === details.deliveredBy);
    const receivedBy = responsibles.find((person) => person.name === details.receivedBy);

    if (
      (flow !== "dispatch" && !originProject) ||
      (flow !== "return" && !destinationProject) ||
      !deliveredBy ||
      !receivedBy
    ) {
      notify("No se pudo registrar el movimiento: revisa la obra y los responsables seleccionados.");
      return;
    }

    setMovementSaving(true);
    const savedIds = new Set<string>();
    const failures: string[] = [];

    try {
      for (const asset of moved) {
        try {
          const response = await apiFetch("/api/movimientos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              herramienta_id: asset.databaseId,
              tipo: type,
              proyecto_origen_id:
                flow === "dispatch" ? null : Number(originProject?.id),
              proyecto_destino_id:
                flow === "return" ? null : Number(destinationProject?.id),
              responsable_origen_id: deliveredBy.id,
              responsable_destino_id: receivedBy.id,
              notas: details.observations,
            }),
          });
          const data = await readOptionalJson<{ error?: string }>(response);

          if (!response.ok) {
            throw new Error(data?.error || `Error del servidor (${response.status}).`);
          }
          savedIds.add(asset.id);
        } catch (error) {
          failures.push(
            `${asset.id}: ${error instanceof Error ? error.message : "Error inesperado."}`,
          );
        }
      }

      if (savedIds.size) {
        setAssets((current) =>
          current.map((asset) =>
            savedIds.has(asset.id)
              ? {
                  ...asset,
                  location: target,
                  status: target === "Bodega principal" ? "Disponible" : "En uso",
                }
              : asset,
          ),
        );
      }

      try {
        const response = await apiFetch("/api/movimientos", { cache: "no-store" });
        const data = await readOptionalJson<ApiMovementsResponse & { error?: string }>(
          response,
        );
        if (!response.ok) {
          throw new Error(data?.error || `Error del servidor (${response.status}).`);
        }
        if (!Array.isArray(data?.movements)) {
          throw new Error("La respuesta del servidor no contiene el historial.");
        }
        setMovements(data.movements.map(mapApiMovement));
        setMovementsError("");
      } catch (error) {
        setMovementsError(
          error instanceof Error ? error.message : "No se pudo actualizar el historial.",
        );
      }

      setFlow(null);
      if (failures.length) {
        notify(
          `${savedIds.size} de ${moved.length} movimientos guardados. ${failures.join(" ")}`,
        );
      } else {
        notify(
          `${savedIds.size} ${savedIds.size === 1 ? "movimiento guardado" : "movimientos guardados"} correctamente`,
        );
      }
    } finally {
      setMovementSaving(false);
    }
  };

  const currentTitle = navItems.find((n) => n.id === page)?.label;
  const profileName = authUser?.usuario ?? "Usuario";
  const profileRole = authUser?.rol === "administrador" ? "Administrador" : "Usuario";
  const profileInitials = profileName.slice(0, 2).toUpperCase();

  const handleAuthenticated = (user: AuthenticatedUser) => {
    setAssets([]);
    setProjects([]);
    setResponsibles([]);
    setMovements([]);
    setGrouped([]);
    setAuthUser(user);
    setAuthStatus("authenticated");
    setAuthError("");
  };

  const signOut = () => {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    setAuthUser(null);
    setAuthStatus("unauthenticated");
    setAuthError("");
  };

  if (authStatus === "checking") {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#eaf1fb] text-[#4e5f76]">
        Verificando sesión...
      </main>
    );
  }
  if (authStatus !== "authenticated") {
    return (
      <LoginScreen
        authError={authError}
        onAuthenticated={handleAuthenticated}
        onClearAuthError={() => setAuthError("")}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <ToolCase size={23} strokeWidth={2.2} />
          </div>
          <div>
            <strong>RH ELECTRONICS</strong>
            <span>Control de inventario</span>
          </div>
        </div>
        <nav>
          <span className="nav-label">OPERACIÓN</span>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => go(item.id)}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {page === item.id && <ChevronRight size={16} className="nav-arrow" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button>
            <Settings size={18} />
            <span>Configuración</span>
          </button>
          <button onClick={signOut}>
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </button>
          <div className="user-card">
            <div className="avatar">{profileInitials}</div>
            <div>
              <strong>{profileName}</strong>
              <span>{profileRole}</span>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header>
          <button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)}>
            <Menu size={22} />
          </button>
          <div>
            <p className="eyebrow">RH ELECTRONICS / {currentTitle?.toUpperCase()}</p>
            <h1>{currentTitle}</h1>
          </div>
          <div className="header-actions">
            <div className="system-status">
              <span /> Sistema actualizado
            </div>
            <div className="header-avatar">
              <UserRound size={18} />
            </div>
          </div>
        </header>

        <div className="content">
          {page === "dashboard" && (
            <Dashboard
              assets={assets}
              projects={projects}
              movements={movements}
              onNavigate={go}
              onDispatch={() => openFlow("dispatch")}
            />
          )}
          {page === "inventory" && !selectedType && (
            <Inventory
              grouped={grouped}
              search={search}
              setSearch={setSearch}
              category={category}
              setCategory={setCategory}
              loading={inventoryLoading}
              error={inventoryError}
              onRetry={() => setInventoryRefresh((value) => value + 1)}
              onSelect={setSelectedType}
              onNew={() => openFlow("newAsset")}
            />
          )}
          {page === "inventory" && selectedType && selectedUnitId === null && (
            <InventoryUnits
              group={selectedType}
              refreshKey={inventoryRefresh}
              onBack={() => setSelectedType(null)}
              onSelect={setSelectedUnitId}
              onAdd={() => openFlow("newAsset")}
              onRefresh={() => setInventoryRefresh((value) => value + 1)}
              notify={notify}
            />
          )}
          {page === "inventory" && selectedType && selectedUnitId !== null && (
            <InventoryUnitDetail
              key={selectedUnitId}
              unitId={selectedUnitId}
              onBack={() => setSelectedUnitId(null)}
              notify={notify}
            />
          )}
          {page === "dispatch" && (
            <DispatchPage movements={movements} onNew={() => openFlow("dispatch")} />
          )}
          {page === "projects" && !selectedProject && (
            <ProjectsPage
              projects={projects}
              assets={assets}
              responsibles={responsibles}
              error={projectsError}
              onSelect={setSelectedProject}
              onNew={() => {
                setEditingProject(null);
                openFlow("newProject");
              }}
              onEdit={(project) => {
                setEditingProject(project);
                openFlow("newProject");
              }}
              onToggle={async (project) => {
                const activo = project.status !== "Activa";
                try {
                  const response = await apiFetch(`/api/proyectos/${project.id}/estado`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ activo }),
                  });
                  const data = await readOptionalJson<{ obra?: ApiProject; error?: string }>(
                    response,
                  );
                  if (!response.ok) {
                    throw new Error(
                      data?.error || `No se pudo actualizar la obra (${response.status}).`,
                    );
                  }
                  if (!data?.obra) {
                    throw new Error("La respuesta del servidor no contiene la obra actualizada.");
                  }

                  const updated = mapApiProject(data.obra);
                  setProjects((list) =>
                    list.map((item) => (item.id === updated.id ? updated : item)),
                  );
                  notify(activo ? "Obra activada" : "Obra finalizada");
                } catch (error) {
                  console.error("Error cambiando el estado de la obra:", error);
                  notify(error instanceof Error ? error.message : "No se pudo actualizar la obra.");
                }
              }}
            />
          )}
          {page === "projects" && selectedProject && (
            <ProjectDetail
              project={projects.find((p) => p.id === selectedProject.id) || selectedProject}
              responsibleName={
                responsibles.find((person) => String(person.id) === selectedProject.responsibleId)
                  ?.name ?? "Sin responsable"
              }
              assets={assets.filter((a) => a.location === selectedProject.name)}
              movements={movements.filter(
                (m) => m.origin === selectedProject.name || m.destination === selectedProject.name,
              )}
              onBack={() => setSelectedProject(null)}
              onReturn={() => openFlow("return", selectedProject.name)}
              onTransfer={() => openFlow("transfer", selectedProject.name)}
            />
          )}
          {page === "movements" && (
            <MovementsPage
              movements={movements}
              loading={movementsLoading}
              error={movementsError}
              search={search}
              setSearch={setSearch}
            />
          )}
          {page === "responsibles" && (
            <ResponsiblesPage
              responsibles={responsibles}
              projects={projects}
              onChange={setResponsibles}
              notify={notify}
            />
          )}
        </div>
      </main>

      {(flow === "dispatch" || flow === "return" || flow === "transfer") && (
        <MovementModal
          flow={flow}
          source={flowProject}
          destination={destination}
          setDestination={setDestination}
          projects={projects.filter((p) => p.status === "Activa" && p.name !== flowProject)}
          assets={sourceAssets}
          responsibles={responsibles.filter((person) => person.status === "Activo")}
          selectedIds={selectedIds}
          toggle={toggleAsset}
          saving={movementSaving}
          onClose={() => {
            if (!movementSaving) setFlow(null);
          }}
          onConfirm={confirmMovement}
        />
      )}
      {flow === "newAsset" && (
        <NewAssetModal
          onClose={() => setFlow(null)}
          categories={inventoryCategories}
          initialGroup={selectedType}
          onSave={async (asset, categoryId) => {
            const response = await apiFetch("/api/herramientas/crear", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                codigo_inventario: uppercaseToolValue(asset.id),
                nombre: uppercaseToolValue(asset.name),
                categoria_id: categoryId,
                marca: uppercaseToolValue(asset.brand),
                modelo: uppercaseToolValue(asset.model),
                numero_serie: uppercaseToolValue(asset.serial),
                fecha_adquisicion: asset.acquired,
                estado: "disponible",
              }),
            });

            if (!response.ok) {
              const data = (await response.json()) as { error?: string };
              throw new Error(
                data.error || `No se pudo registrar la herramienta (${response.status}).`,
              );
            }

            setAssets((list) => [...list, asset]);
            setInventoryRefresh((value) => value + 1);
            setFlow(null);
            notify("Herramienta registrada correctamente");
          }}
        />
      )}
      {flow === "newProject" && (
        <NewProjectModal
          key={editingProject?.id ?? "new"}
          onClose={() => setFlow(null)}
          responsibles={responsibles}
          project={editingProject}
          onSave={async (values) => {
            const response = await apiFetch(
              editingProject ? `/api/proyectos/${editingProject.id}` : "/api/proyectos/crear",
              {
                method: editingProject ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  nombre: values.name,
                  activo: editingProject ? editingProject.status === "Activa" : true,
                  responsable_id: Number(values.responsibleId),
                }),
              },
            );
            const data = await readOptionalJson<{ obra?: ApiProject; error?: string }>(
              response,
            );
            if (!response.ok) {
              throw new Error(
                data?.error ||
                  `No se pudo ${editingProject ? "actualizar" : "registrar"} la obra (${response.status}).`,
              );
            }
            if (!data?.obra) {
              throw new Error("La respuesta del servidor no contiene la obra guardada.");
            }

            const project = mapApiProject(data.obra);
            if (editingProject) {
              const previousName = editingProject.name;
              setProjects((list) =>
                list.map((current) => (current.id === editingProject.id ? project : current)),
              );
              if (previousName !== project.name) {
                setResponsibles((list) =>
                  list.map((person) =>
                    person.project === previousName
                      ? { ...person, project: project.name }
                      : person,
                  ),
                );
                setAssets((list) =>
                  list.map((asset) =>
                    asset.location === previousName
                      ? { ...asset, location: project.name }
                      : asset,
                  ),
                );
                setMovements((list) =>
                  list.map((movement) => ({
                    ...movement,
                    origin:
                      movement.origin === previousName ? project.name : movement.origin,
                    destination:
                      movement.destination === previousName
                        ? project.name
                        : movement.destination,
                  })),
                );
              }
            } else {
              setProjects((list) => [...list, project]);
            }
            setProjectsError("");
            setEditingProject(null);
            setFlow(null);
            notify(editingProject ? "Obra actualizada correctamente" : "Obra creada correctamente");
          }}
        />
      )}
      {toast && (
        <div className="toast">
          <div>
            <Check size={17} />
          </div>
          {toast}
        </div>
      )}
    </div>
  );
}

function Dashboard({
  assets,
  projects,
  movements,
  onNavigate,
  onDispatch,
}: {
  assets: Asset[];
  projects: Project[];
  movements: Movement[];
  onNavigate: (p: Page) => void;
  onDispatch: () => void;
}) {
  const warehouse = assets.filter((a) => a.location === "Bodega principal").length;
  const kpis = [
    {
      label: "Herramientas registradas",
      value: assets.length,
      note: "Unidades físicas",
      icon: ToolCase,
      color: "navy",
    },
    {
      label: "Disponibles en bodega",
      value: warehouse,
      note: `${Math.round((warehouse / assets.length) * 100)}% del inventario`,
      icon: Warehouse,
      color: "green",
    },
    {
      label: "Distribuidas en obras",
      value: assets.length - warehouse,
      note: `${projects.filter((p) => p.status === "Activa").length} ubicaciones activas`,
      icon: HardHat,
      color: "blue",
    },
    {
      label: "Obras activas",
      value: projects.filter((p) => p.status === "Activa").length,
      note: "Operación vigente",
      icon: Building2,
      color: "amber",
    },
  ];
  return (
    <>
      <div className="welcome-row">
        <div>
          <h2>Buenos días, Christian</h2>
          <p>Este es el estado general del inventario al día de hoy.</p>
        </div>
        <Button onClick={onDispatch}>
          <Plus size={17} /> Nuevo despacho
        </Button>
      </div>
      <div className="kpi-grid">
        {kpis.map((k) => (
          <div className="kpi-card" key={k.label}>
            <div className={`kpi-icon ${k.color}`}>
              <k.icon size={21} />
            </div>
            <div className="kpi-value">{k.value}</div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-note">
              <span className={k.color === "green" ? "dot-green" : ""} />
              {k.note}
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel recent-panel">
          <div className="panel-head">
            <div>
              <h3>Movimientos recientes</h3>
              <p>Últimas actualizaciones del inventario</p>
            </div>
            <button className="text-link" onClick={() => onNavigate("movements")}>
              Ver historial <ArrowRight size={15} />
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Movimiento</th>
                  <th>Herramienta</th>
                  <th>Ruta</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 5).map((m) => (
                  <tr key={m.id}>
                    <td>
                      <span className="date-cell">{m.date.split(" · ")[0]}</span>
                      <small>{m.date.split(" · ")[1]}</small>
                    </td>
                    <td>
                      <Badge tone={movementTone(m.type)}>{m.type}</Badge>
                    </td>
                    <td>
                      <strong>{m.assetName}</strong>
                      <small>{m.assetId}</small>
                    </td>
                    <td>
                      <div className="route">
                        <span>{m.origin}</span>
                        <ArrowRight size={14} />
                        <strong>{m.destination}</strong>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="panel quick-panel">
          <div className="panel-head">
            <div>
              <h3>Acciones rápidas</h3>
              <p>Operaciones frecuentes</p>
            </div>
          </div>
          <button onClick={onDispatch}>
            <span className="quick-icon blue">
              <PackageCheck size={19} />
            </span>
            <span>
              <strong>Registrar despacho</strong>
              <small>De bodega hacia una obra</small>
            </span>
            <ChevronRight size={17} />
          </button>
          <button onClick={() => onNavigate("projects")}>
            <span className="quick-icon green">
              <ArrowLeft size={19} />
            </span>
            <span>
              <strong>Registrar devolución</strong>
              <small>Regresar unidades a bodega</small>
            </span>
            <ChevronRight size={17} />
          </button>
          <button onClick={() => onNavigate("projects")}>
            <span className="quick-icon violet">
              <ArrowRightLeft size={19} />
            </span>
            <span>
              <strong>Trasladar herramientas</strong>
              <small>Movimiento entre obras</small>
            </span>
            <ChevronRight size={17} />
          </button>
          <button onClick={() => onNavigate("inventory")}>
            <span className="quick-icon gray">
              <Search size={19} />
            </span>
            <span>
              <strong>Consultar inventario</strong>
              <small>Buscar una herramienta</small>
            </span>
            <ChevronRight size={17} />
          </button>
        </aside>
      </div>
    </>
  );
}

function Inventory({
  grouped,
  search,
  setSearch,
  category,
  setCategory,
  loading,
  error,
  onRetry,
  onSelect,
  onNew,
}: {
  grouped: InventoryGroup[];
  search: string;
  setSearch: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onSelect: (group: InventoryGroup) => void;
  onNew: () => void;
}) {
  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Inventario general</h2>
          <p>Consulta las existencias agrupadas por tipo de herramienta.</p>
        </div>
        <Button onClick={onNew}>
          <Plus size={17} /> Nueva herramienta
        </Button>
      </div>
      <section className="panel">
        <div className="toolbar">
          <label className="search">
            <Search size={18} />
            <input
              className="uppercase-input"
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre..."
            />
          </label>
          <label className="select-control">
            <SlidersHorizontal size={16} />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Todas</option>
              <option>Eléctrica</option>
              <option>Escaleras</option>
              <option>Seguridad</option>
              <option>Maquinaria</option>
            </select>
          </label>
          <div className="result-count">{grouped.length} tipos de herramienta</div>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div className="empty">
              <p>Cargando inventario...</p>
            </div>
          ) : error ? (
            <div className="empty">
              <h3>No se pudo cargar el inventario</h3>
              <p>{error}</p>
              <Button onClick={onRetry}>Reintentar</Button>
            </div>
          ) : (
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Herramienta</th>
                  <th>Categoría</th>
                  <th>Total empresa</th>
                  <th>En bodega</th>
                  <th>En obras</th>
                </tr>
              </thead>
              <tbody>
                {grouped.map((g) => (
                  <tr
                    key={`${g.name}-${g.category}`}
                    className="clickable"
                    onClick={() => onSelect(g)}
                  >
                    <td>
                      <div className="tool-name">
                        <span>
                          <ToolCase size={19} />
                        </span>
                        <strong>{g.name}</strong>
                      </div>
                    </td>
                    <td>
                      <Badge tone="gray">{g.category}</Badge>
                    </td>
                    <td>
                      <strong className="number">{g.total}</strong>
                    </td>
                    <td>
                      <span className="stock stock-green">{g.warehouse}</span>
                    </td>
                    <td>
                      <div className="inventory-unit-action">
                        <span className="stock stock-blue">{g.sites}</span>
                        <button
                          className="text-link"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelect(g);
                          }}
                        >
                          Ver unidades <ChevronRight size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!loading && !error && !grouped.length && (
          <div className="empty">
            <Search size={26} />
            <h3>Sin resultados</h3>
            <p>Prueba con otro término o categoría.</p>
          </div>
        )}
      </section>
    </>
  );
}

function InventoryUnits({
  group,
  refreshKey,
  onBack,
  onSelect,
  onAdd,
  onRefresh,
  notify,
}: {
  group: InventoryGroup;
  refreshKey: number;
  onBack: () => void;
  onSelect: (id: number) => void;
  onAdd: () => void;
  onRefresh: () => void;
  notify: (message: string) => void;
}) {
  const [units, setUnits] = useState<InventoryUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [unitToComplete, setUnitToComplete] = useState<InventoryUnit | null>(null);
  const [unitToDelete, setUnitToDelete] = useState<InventoryUnit | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deletingUnit, setDeletingUnit] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadUnits = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          nombre: group.name,
          categoria: group.categoryId === null ? "" : group.category,
        });
        const response = await apiFetch(`/api/herramientas/unidades?${params}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = (await response.json()) as InventoryUnitsResponse & { error?: string };

        if (!response.ok) {
          throw new Error(
            data.error || `No se pudieron cargar las unidades (${response.status}).`,
          );
        }
        if (!Array.isArray(data.unidades)) {
          throw new Error("La respuesta del servidor no contiene una lista de unidades.");
        }

        setUnits(data.unidades);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Ocurrió un error inesperado al cargar las unidades.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadUnits();
    return () => controller.abort();
  }, [group.name, group.category, group.categoryId, refreshKey, retry]);

  const confirmDelete = async () => {
    if (!unitToDelete || deletingUnit) return;

    setDeletingUnit(true);
    setDeleteError("");
    try {
      const response = await apiFetch(`/api/herramientas/${unitToDelete.id}/borrar`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await readOptionalJson<{ error?: string }>(response);
        throw new Error(
          data?.error || `No se pudo eliminar la herramienta (${response.status}).`,
        );
      }

      setUnits((current) => current.filter((unit) => unit.id !== unitToDelete.id));
      setUnitToDelete(null);
      onRefresh();
      notify("Herramienta eliminada correctamente");
    } catch (deleteError) {
      setDeleteError(
        deleteError instanceof Error
          ? deleteError.message
          : "No se pudo eliminar la herramienta.",
      );
    } finally {
      setDeletingUnit(false);
    }
  };

  return (
    <>
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} /> Volver al inventario
      </button>
      <div className="page-intro">
        <div>
          <h2>{group.name}</h2>
          <p>
            {group.category} · {units.length} {units.length === 1 ? "unidad" : "unidades"}
          </p>
        </div>
        <div className="inventory-unit-buttons">
          <Button variant="secondary" onClick={onAdd}>
            <Plus size={17} /> Agregar nueva herramienta
          </Button>
          <Button variant="secondary" onClick={onAdd}>
            <Plus size={17} /> Agregar unidad
          </Button>
        </div>
      </div>
      <section className="panel">
        <div className="table-wrap">
          {loading ? (
            <div className="empty">
              <p>Cargando unidades...</p>
            </div>
          ) : error ? (
            <div className="empty">
              <h3>No se pudieron cargar las unidades</h3>
              <p>{error}</p>
              <Button onClick={() => setRetry((value) => value + 1)}>Reintentar</Button>
            </div>
          ) : units.length === 0 ? (
            <div className="empty">
              <h3>Sin unidades</h3>
              <p>No encontramos unidades para esta herramienta.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Marca / Modelo</th>
                  <th>Serial</th>
                  <th>Ubicación actual</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {units.map((unit) => {
                  const status = unit.estado.toLowerCase();
                  const tone: "green" | "blue" | "amber" | "gray" =
                    status === "disponible"
                      ? "green"
                      : status === "en uso"
                        ? "blue"
                        : status === "mantenimiento"
                          ? "amber"
                          : "gray";

                  return (
                    <tr
                      className="clickable"
                      key={unit.id}
                      onClick={() =>
                        unit.tiene_hoja_vida
                          ? onSelect(unit.id)
                          : setUnitToComplete(unit)
                      }
                    >
                      <td>
                        <strong>{unit.codigo}</strong>
                      </td>
                      <td>
                        <strong>{unit.marca || "—"}</strong>
                        <small>{unit.modelo || "—"}</small>
                      </td>
                      <td>{unit.serial || "—"}</td>
                      <td>{unit.ubicacion_actual}</td>
                      <td>
                        <Badge tone={tone}>{unit.estado}</Badge>
                      </td>
                      <td>
                        <div className="unit-row-actions">
                          <button
                            className="row-action"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              if (unit.tiene_hoja_vida) onSelect(unit.id);
                              else setUnitToComplete(unit);
                            }}
                          >
                            {unit.tiene_hoja_vida ? "Hoja de vida" : "Agregar hoja de vida"}
                            <ChevronRight size={15} />
                          </button>
                          <button
                            className="row-action"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setUnitToComplete(unit);
                            }}
                          >
                            <Pencil size={14} /> Editar
                          </button>
                          <button
                            className="row-action row-delete"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setDeleteError("");
                              setUnitToDelete(unit);
                            }}
                          >
                            <Trash2 size={14} /> Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
      {unitToComplete && (
        <AssetSheetModal
          unit={unitToComplete}
          onClose={() => setUnitToComplete(null)}
          onSave={async (details) => {
            const response = await apiFetch(
              `/api/herramientas/${unitToComplete.id}/hoja-vida`,
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(details),
              },
            );

            if (!response.ok) {
              const data = (await response.json()) as { error?: string };
              throw new Error(
                data.error || `No se pudo guardar la hoja de vida (${response.status}).`,
              );
            }

            setUnitToComplete(null);
            setUnits((current) =>
              current.map((unit) =>
                unit.id === unitToComplete.id
                  ? {
                      ...unit,
                      marca: details.marca,
                      modelo: details.modelo,
                      serial: details.numero_serie,
                      fecha_adquisicion: details.fecha_adquisicion,
                      tiene_hoja_vida: true,
                    }
                  : unit,
              ),
            );
            onRefresh();
            notify("Hoja de vida guardada correctamente");
          }}
        />
      )}
      {unitToDelete && (
        <Modal
          title="Eliminar herramienta"
          subtitle={`Confirma la eliminación de ${unitToDelete.codigo}.`}
          onClose={() => {
            if (!deletingUnit) setUnitToDelete(null);
          }}
        >
          <div className="modal-body delete-confirmation">
            <p>
              ¿Seguro que deseas eliminar la herramienta <strong>{unitToDelete.codigo}</strong>?
            </p>
            <p>Esta acción no se puede deshacer.</p>
            {deleteError && (
              <p className="form-error" role="alert">
                {deleteError}
              </p>
            )}
          </div>
          <div className="modal-foot">
            <div>La unidad se quitará del inventario.</div>
            <span>
              <Button
                variant="ghost"
                disabled={deletingUnit}
                onClick={() => setUnitToDelete(null)}
              >
                Cancelar
              </Button>
              <Button variant="danger" disabled={deletingUnit} onClick={() => void confirmDelete()}>
                <Trash2 size={15} /> {deletingUnit ? "Eliminando..." : "Eliminar"}
              </Button>
            </span>
          </div>
        </Modal>
      )}
    </>
  );
}

function AssetSheetModal({
  unit,
  onClose,
  onSave,
}: {
  unit: InventoryUnit;
  onClose: () => void;
  onSave: (details: AssetSheetInput) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const details: AssetSheetInput = {
      marca: uppercaseToolValue(String(form.get("brand"))),
      modelo: uppercaseToolValue(String(form.get("model"))),
      numero_serie: uppercaseToolValue(String(form.get("serial"))),
      fecha_adquisicion: String(form.get("date")),
    };

    setSaving(true);
    setError("");
    try {
      await onSave(details);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar la hoja de vida.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={unit.tiene_hoja_vida ? "Editar información" : "Agregar hoja de vida"}
      subtitle={`${unit.codigo} · ${unit.tiene_hoja_vida ? "Actualiza los datos de identificación y compra." : "Completa los datos de identificación y compra."}`}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="modal-body form-grid">
          <div className="form-group">
            <label>Marca</label>
            <input
              className="uppercase-input"
              name="brand"
              required
              autoCapitalize="characters"
              autoComplete="off"
              defaultValue={unit.marca ?? ""}
            />
          </div>
          <div className="form-group">
            <label>Modelo</label>
            <input
              className="uppercase-input"
              name="model"
              required
              autoCapitalize="characters"
              autoComplete="off"
              defaultValue={unit.modelo ?? ""}
            />
          </div>
          <div className="form-group">
            <label>Número de serie</label>
            <input
              className="uppercase-input"
              name="serial"
              required
              autoCapitalize="characters"
              autoComplete="off"
              defaultValue={unit.serial ?? ""}
            />
          </div>
          <div className="form-group">
            <label>Fecha de adquisición</label>
            <input
              name="date"
              type="date"
              required
              autoComplete="off"
              defaultValue={unit.fecha_adquisicion?.slice(0, 10) ?? ""}
            />
          </div>
          {error && (
            <p className="form-error full" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="modal-foot">
          <div>
            <ShieldCheck size={17} /> Los datos quedarán vinculados a esta unidad.
          </div>
          <span>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar hoja de vida"}
            </Button>
          </span>
        </div>
      </form>
    </Modal>
  );
}

function InventoryUnitDetail({
  unitId,
  onBack,
  notify,
}: {
  unitId: number;
  onBack: () => void;
  notify: (message: string) => void;
}) {
  const [asset, setAsset] = useState<Asset | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [editingAsset, setEditingAsset] = useState(false);

  useEffect(() => {
    setAsset(null);
    setMovements([]);
    setLoading(true);
    setError("");

    const controller = new AbortController();

    const loadDetail = async () => {
      try {
        const options = { signal: controller.signal, cache: "no-store" as const };
        const [detailResponse, movementsResponse, photosResponse] = await Promise.all([
          apiFetch(`/api/herramientas/${unitId}`, options),
          apiFetch(`/api/herramientas/${unitId}/movimientos`, options),
          apiFetch(`/api/herramientas/${unitId}/fotos`, options),
        ]);
        const data = (await detailResponse.json()) as InventoryUnitDetailData & {
          error?: string;
        };
        const movementData = (await movementsResponse.json()) as ApiMovementsResponse & {
          error?: string;
        };
        const photoData = (await photosResponse.json()) as ApiPhotosResponse & {
          error?: string;
        };

        if (!detailResponse.ok) {
          throw new Error(
            data.error || `No se pudo cargar la hoja de vida (${detailResponse.status}).`,
          );
        }
        if (!movementsResponse.ok) {
          throw new Error(
            movementData.error ||
              `No se pudo cargar el historial (${movementsResponse.status}).`,
          );
        }
        if (!photosResponse.ok) {
          throw new Error(
            photoData.error || `No se pudieron cargar las fotos (${photosResponse.status}).`,
          );
        }
        if (!Array.isArray(movementData.movements) || !Array.isArray(photoData.photos)) {
          throw new Error("La respuesta del servidor no contiene el historial o las fotos.");
        }

        const statuses: Record<string, Asset["status"]> = {
          disponible: "Disponible",
          asignada: "En uso",
          mantenimiento: "Mantenimiento",
          retirada: "Retirada",
        };
        setAsset({
          id: data.codigo_inventario,
          databaseId: data.id,
          name: data.nombre,
          category: data.categoria ?? "Sin categoría",
          brand: data.marca ?? "",
          model: data.modelo ?? "",
          serial: data.serial ?? "",
          acquired: data.fecha_adquisicion?.slice(0, 10) ?? "",
          location: data.ubicacion,
          status: statuses[data.estado] ?? "Mantenimiento",
          photos: photoData.photos.map(mapApiPhoto),
        });
        setMovements(
          movementData.movements.map((movement) => ({
            ...movement,
            assetId: data.codigo_inventario,
            assetName: data.nombre,
            observations: movement.notes ?? "",
            accessoriesVerified: false,
          })),
        );
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Ocurrió un error inesperado al cargar la hoja de vida.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadDetail();
    return () => controller.abort();
  }, [unitId, retry]);

  const addPhoto = async (upload: PhotoUpload) => {
    const body = new FormData();
    body.append("photos", upload.file);
    body.append("kind", upload.kind);
    body.append("description", upload.description);

    const response = await apiFetch(`/api/herramientas/${unitId}/fotos`, {
      method: "POST",
      body,
    });
    const data = await readOptionalJson<
      ApiPhotosResponse & { photo?: ApiPhoto; error?: string }
    >(response);

    if (!response.ok) {
      throw new Error(data?.error || `No se pudo guardar la foto (${response.status}).`);
    }

    let savedPhotoData = data?.photos?.[0] ?? data?.photo;
    if (!savedPhotoData) {
      const photosResponse = await apiFetch(`/api/herramientas/${unitId}/fotos`, {
        cache: "no-store",
      });
      const photosData = await readOptionalJson<ApiPhotosResponse & { error?: string }>(
        photosResponse,
      );

      if (!photosResponse.ok) {
        throw new Error(
          photosData?.error ||
            `La foto se envió, pero no se pudo actualizar la galería (${photosResponse.status}).`,
        );
      }
      if (!Array.isArray(photosData?.photos)) {
        throw new Error("El servidor no devolvió la galería actualizada después de guardar la foto.");
      }

      const existingIds = new Set((asset?.photos ?? []).map((photo) => photo.id));
      const refreshedPhotos = photosData.photos.map(mapApiPhoto);
      const savedPhoto = refreshedPhotos.find((photo) => !existingIds.has(photo.id));
      if (!savedPhoto) {
        throw new Error(
          "El servidor aceptó la solicitud, pero no confirmó una nueva foto en la galería.",
        );
      }

      setAsset((current) => (current ? { ...current, photos: refreshedPhotos } : current));
      return savedPhoto;
    }

    const savedPhoto = mapApiPhoto(savedPhotoData);
    setAsset((current) =>
      current
        ? {
            ...current,
            photos: current.photos.some((photo) => photo.id === savedPhoto.id)
              ? current.photos
              : [...current.photos, savedPhoto],
          }
        : current,
    );
    return savedPhoto;
  };

  const replacePhoto = async (photoId: string, file: File) => {
    const body = new FormData();
    body.append("photo", file);

    const response = await apiFetch(`/api/herramientas/${unitId}/fotos/${photoId}`, {
      method: "PUT",
      body,
    });
    const data = (await response.json()) as { photo?: ApiPhoto; error?: string };

    if (!response.ok) {
      throw new Error(data.error || `No se pudo reemplazar la foto (${response.status}).`);
    }
    if (!data.photo) throw new Error("La respuesta del servidor no contiene la foto reemplazada.");

    return mapApiPhoto(data.photo);
  };

  const deletePhoto = async (photoId: string) => {
    const response = await apiFetch(`/api/herramientas/${unitId}/fotos/${photoId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      throw new Error(data.error || `No se pudo eliminar la foto (${response.status}).`);
    }
  };

  if (loading) {
    return (
      <div className="empty">
        <p>Cargando hoja de vida...</p>
      </div>
    );
  }
  if (error || !asset) {
    return (
      <>
        <button className="back-link" onClick={onBack}>
          <ArrowLeft size={17} /> Volver a unidades
        </button>
        <div className="empty">
          <h3>No se pudo cargar la hoja de vida</h3>
          <p>{error || "No se encontró la herramienta."}</p>
          <Button onClick={() => setRetry((value) => value + 1)}>Reintentar</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <AssetDetail
        asset={asset}
        movements={movements}
        onBack={onBack}
        onUpdate={setAsset}
        onEdit={() => setEditingAsset(true)}
        notify={notify}
        onAddPhoto={addPhoto}
        onReplacePhoto={replacePhoto}
        onRemovePhoto={deletePhoto}
      />
      {editingAsset && (
        <AssetSheetModal
          unit={{
            id: asset.databaseId ?? unitId,
            codigo: asset.id,
            marca: asset.brand || null,
            modelo: asset.model || null,
            serial: asset.serial || null,
            fecha_adquisicion: asset.acquired || null,
            ubicacion_actual: asset.location,
            estado: asset.status,
            tiene_hoja_vida: true,
          }}
          onClose={() => setEditingAsset(false)}
          onSave={async (details) => {
            const response = await apiFetch(`/api/herramientas/${unitId}/hoja-vida`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(details),
            });

            if (!response.ok) {
              const data = await readOptionalJson<{ error?: string }>(response);
              throw new Error(
                data?.error ||
                  `No se pudo actualizar la información (${response.status}).`,
              );
            }

            setAsset((current) =>
              current
                ? {
                    ...current,
                    brand: details.marca,
                    model: details.modelo,
                    serial: details.numero_serie,
                    acquired: details.fecha_adquisicion,
                  }
                : current,
            );
            setEditingAsset(false);
            notify("Información actualizada correctamente");
          }}
        />
      )}
    </>
  );
}

function TypeDetail({
  name,
  assets,
  onBack,
  onSelect,
}: {
  name: string;
  assets: Asset[];
  onBack: () => void;
  onSelect: (a: Asset) => void;
}) {
  return (
    <>
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} /> Volver al inventario
      </button>
      <div className="page-intro">
        <div>
          <div className="title-line">
            <div className="large-tool-icon">
              <ToolCase size={24} />
            </div>
            <div>
              <h2>{name}</h2>
              <p>{assets.length} unidades físicas registradas</p>
            </div>
          </div>
        </div>
        <Button variant="secondary">
          <Plus size={17} /> Agregar unidad
        </Button>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Marca / Modelo</th>
                <th>Serial</th>
                <th>Ubicación actual</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr className="clickable" key={a.id} onClick={() => onSelect(a)}>
                  <td>
                    <strong>{a.id}</strong>
                  </td>
                  <td>
                    <strong>{a.brand}</strong>
                    <small>{a.model}</small>
                  </td>
                  <td>{a.serial}</td>
                  <td>
                    <div className="location-cell">
                      {a.location === "Bodega principal" ? (
                        <Warehouse size={16} />
                      ) : (
                        <Building2 size={16} />
                      )}
                      {a.location}
                    </div>
                  </td>
                  <td>
                    <Badge
                      tone={
                        a.status === "Disponible"
                          ? "green"
                          : a.status === "En uso"
                            ? "blue"
                            : "amber"
                      }
                    >
                      {a.status}
                    </Badge>
                  </td>
                  <td>
                    <button className="row-action">
                      Hoja de vida <ChevronRight size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function AssetDetail({
  asset,
  movements,
  onBack,
  onUpdate,
  onEdit,
  notify,
  onAddPhoto,
  onReplacePhoto,
  onRemovePhoto,
}: {
  asset: Asset;
  movements: Movement[];
  onBack: () => void;
  onUpdate: (asset: Asset) => void;
  onEdit: () => void;
  notify: (message: string) => void;
  onAddPhoto: (upload: PhotoUpload) => Promise<AssetPhoto>;
  onReplacePhoto: (photoId: string, file: File) => Promise<AssetPhoto>;
  onRemovePhoto: (photoId: string) => Promise<void>;
}) {
  const [photoModal, setPhotoModal] = useState<"general" | "novelty" | null>(null);
  const [lightbox, setLightbox] = useState<AssetPhoto | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<AssetPhoto | null>(null);
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const addPhoto = async (upload: PhotoUpload) => {
    setPhotoError("");
    try {
      const photo = await onAddPhoto(upload);
      notify(
        photo.kind === "Novedad"
          ? "Novedad fotográfica registrada"
          : "Fotografía agregada",
      );
      return photo;
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "No se pudo guardar la foto.");
      throw error;
    }
  };

  const removePhoto = async (id: string) => {
    setPhotoError("");
    try {
      await onRemovePhoto(id);
      onUpdate({ ...asset, photos: asset.photos.filter((photo) => photo.id !== id) });
      notify("Fotografía eliminada");
      return true;
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "No se pudo eliminar la foto.");
      return false;
    }
  };

  const confirmRemovePhoto = async () => {
    if (!photoToDelete || deletingPhoto) return;

    setDeletingPhoto(true);
    const deleted = await removePhoto(photoToDelete.id);
    setDeletingPhoto(false);
    if (deleted) setPhotoToDelete(null);
  };

  const replacePhoto = async (id: string, file?: File) => {
    if (!file) return;
    setPhotoError("");
    try {
      const updatedPhoto = await onReplacePhoto(id, file);
      onUpdate({
        ...asset,
        photos: asset.photos.map((photo) => (photo.id === id ? updatedPhoto : photo)),
      });
      notify("Fotografía reemplazada");
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "No se pudo reemplazar la foto.");
    }
  };

  return (
    <>
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} /> Volver a unidades
      </button>
      <div className="asset-hero panel">
        <div className="asset-photo">
          {asset.photos[0] ? (
            <img src={asset.photos[0].url} alt={asset.photos[0].description} />
          ) : (
            <ToolCase size={48} />
          )}
        </div>
        <div className="asset-main">
          <span className="asset-code">{asset.id}</span>
          <h2>{asset.name}</h2>
          <p>
            {asset.brand} · {asset.model}
          </p>
        </div>
        <div className="asset-location">
          <small>UBICACIÓN ACTUAL</small>
          <strong>{asset.location}</strong>
          <Badge
            tone={
              asset.status === "Disponible"
                ? "green"
                : asset.status === "En uso"
                  ? "blue"
                  : "amber"
            }
          >
            {asset.status}
          </Badge>
        </div>
        <Button variant="secondary" onClick={onEdit}>
          <Pencil size={15} /> Editar información
        </Button>
      </div>
      <div className="detail-grid">
        <section className="panel detail-card">
          <div className="panel-head">
            <div>
              <h3>Información de la unidad</h3>
              <p>Datos de identificación y compra</p>
            </div>
          </div>
          <div className="info-grid">
            {[
              ["Código interno", asset.id],
              ["Marca", asset.brand],
              ["Modelo", asset.model],
              ["Número de serie", asset.serial],
              ["Fecha de adquisición", asset.acquired],
              ["Categoría", asset.category],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="panel timeline-card">
          <div className="panel-head">
            <div>
              <h3>Historial de movimientos</h3>
              <p>Trazabilidad de esta unidad</p>
            </div>
          </div>
          <div className="timeline">
            {movements.length ? (
              movements.map((m) => (
                <div className="timeline-item" key={m.id}>
                  <span className={`timeline-dot ${movementTone(m.type)}`} />
                  <div>
                    <div className="timeline-title">
                      <strong>{m.type}</strong>
                      <small>{m.date}</small>
                    </div>
                    <p>
                      {m.origin} <ArrowRight size={13} /> {m.destination}
                    </p>
                    <div className="movement-people-line">
                      <UserRound size={12} />
                      <span>{m.deliveredBy}</span>
                      <ArrowRight size={11} />
                      <span>{m.receivedBy}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty compact">
                <Clock3 size={23} />
                <p>Sin movimientos recientes registrados.</p>
              </div>
            )}
          </div>
        </section>
      </div>
      <section className="panel photo-section">
        <div className="panel-head">
          <div>
            <h3>Galería de fotografías</h3>
            <p>{asset.photos.length} imágenes vinculadas a esta unidad</p>
          </div>
          <div className="button-group">
            <Button variant="secondary" onClick={() => setPhotoModal("novelty")}>
              <Wrench size={16} /> Registrar novedad
            </Button>
            <Button onClick={() => setPhotoModal("general")}>
              <ImagePlus size={16} /> Agregar fotografías
            </Button>
          </div>
        </div>
        {photoError && (
          <p className="form-error" role="alert">
            {photoError}
          </p>
        )}
        {asset.photos.length ? (
          <div className="photo-grid">
            {asset.photos.map((photo) => (
              <article className="photo-card" key={photo.id}>
                <button className="photo-preview" onClick={() => setLightbox(photo)}>
                  <img src={photo.url} alt={photo.description} />
                  <span>
                    <Maximize2 size={17} /> Ampliar
                  </span>
                </button>
                <div className="photo-meta">
                  <Badge tone={photo.kind === "Novedad" ? "amber" : "gray"}>{photo.kind}</Badge>
                  <p>{photo.description}</p>
                  <div>
                    <label className="photo-action">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => replacePhoto(photo.id, e.target.files?.[0])}
                      />
                      <Upload size={14} /> Reemplazar
                    </label>
                    <button
                      className="photo-action danger"
                      type="button"
                      onClick={() => {
                        setPhotoError("");
                        setPhotoToDelete(photo);
                      }}
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <label className="photo-empty" onClick={() => setPhotoModal("general")}>
            <span>
              <Camera size={25} />
            </span>
            <strong>Agrega la primera fotografía</strong>
            <p>Documenta el estado, identificación y accesorios de esta herramienta.</p>
          </label>
        )}
      </section>
      {photoModal && (
        <PhotoUploadModal
          novelty={photoModal === "novelty"}
          onClose={() => setPhotoModal(null)}
          onSave={addPhoto}
        />
      )}
      {photoToDelete && (
        <Modal
          title="Eliminar fotografía"
          subtitle="Confirma si deseas quitar esta foto de la hoja de vida."
          onClose={() => {
            if (!deletingPhoto) setPhotoToDelete(null);
          }}
        >
          <div className="modal-body delete-confirmation">
            <p>
              ¿Seguro que deseas eliminar <strong>{photoToDelete.description}</strong>?
            </p>
            <p>Esta acción no se puede deshacer.</p>
            {photoError && (
              <p className="form-error" role="alert">
                {photoError}
              </p>
            )}
          </div>
          <div className="modal-foot">
            <div>La fotografía se quitará de la galería.</div>
            <span>
              <Button
                variant="ghost"
                disabled={deletingPhoto}
                onClick={() => setPhotoToDelete(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                disabled={deletingPhoto}
                onClick={() => void confirmRemovePhoto()}
              >
                <Trash2 size={15} /> {deletingPhoto ? "Eliminando..." : "Eliminar fotografía"}
              </Button>
            </span>
          </div>
        </Modal>
      )}
      {lightbox && (
        <div
          className="lightbox"
          onMouseDown={(e) => e.target === e.currentTarget && setLightbox(null)}
        >
          <button className="lightbox-close" onClick={() => setLightbox(null)}>
            <X size={22} />
          </button>
          <div>
            <img src={lightbox.url} alt={lightbox.description} />
            <section>
              <Badge tone={lightbox.kind === "Novedad" ? "amber" : "gray"}>{lightbox.kind}</Badge>
              <p>{lightbox.description}</p>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

function DispatchPage({ movements, onNew }: { movements: Movement[]; onNew: () => void }) {
  const dispatches = movements.filter(
    (movement) => movement.type === "Despacho a obra" || movement.type === "Préstamo",
  );
  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Despachos a obras</h2>
          <p>Gestiona las salidas desde la bodega principal.</p>
        </div>
        <Button onClick={onNew}>
          <Plus size={17} /> Nuevo despacho
        </Button>
      </div>
      <div className="mini-kpis">
        <div>
          <PackageCheck size={20} />
          <span>
            <small>Despachos este mes</small>
            <strong>{dispatches.length}</strong>
          </span>
        </div>
        <div>
          <ToolCase size={20} />
          <span>
            <small>Unidades despachadas</small>
            <strong>{dispatches.length}</strong>
          </span>
        </div>
        <div>
          <CircleGauge size={20} />
          <span>
            <small>Último movimiento</small>
            <strong>{formatMovementTimestamp(dispatches[0]?.occurredAt)}</strong>
          </span>
        </div>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h3>Despachos recientes</h3>
            <p>Registro de salidas confirmadas</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Herramienta</th>
                <th>Código</th>
                <th>Destino</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {dispatches.map((m) => (
                <tr key={m.id}>
                  <td>{m.date}</td>
                  <td>
                    <strong>{m.assetName}</strong>
                  </td>
                  <td>{m.assetId}</td>
                  <td>
                    <div className="location-cell">
                      <Building2 size={16} />
                      {m.destination}
                    </div>
                  </td>
                  <td>
                    <Badge tone="green">Confirmado</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function ProjectsPage({
  projects,
  assets,
  responsibles,
  error,
  onSelect,
  onNew,
  onEdit,
  onToggle,
}: {
  projects: Project[];
  assets: Asset[];
  responsibles: Responsible[];
  error: string;
  onSelect: (p: Project) => void;
  onNew: () => void;
  onEdit: (p: Project) => void;
  onToggle: (p: Project) => void | Promise<void>;
}) {
  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Obras y unidades</h2>
          <p>Administra ubicaciones y consulta su inventario actual.</p>
        </div>
        <Button onClick={onNew}>
          <Plus size={17} /> Nueva obra
        </Button>
      </div>
      {error && (
        <section className="panel">
          <p className="form-error" role="alert">
            {error}
          </p>
        </section>
      )}
      {!error && projects.length === 0 && (
        <section className="panel">
          <div className="empty compact">
            <p>No hay obras registradas todavía.</p>
          </div>
        </section>
      )}
      <div className="project-grid">
        {projects.map((p) => {
          const count = assets.filter((a) => a.location === p.name).length;
          const responsibleName =
            responsibles.find((person) => String(person.id) === p.responsibleId)?.name ??
            "Sin responsable";
          return (
            <article className="project-card panel" key={p.id}>
              <div className="project-top">
                <div className="project-icon">
                  <Building2 size={22} />
                </div>
                <Badge tone={p.status === "Activa" ? "green" : "gray"}>{p.status}</Badge>
              </div>
              <h3>{p.name}</h3>
              <p>
                <UserRound size={14} /> {responsibleName}
              </p>
              <div className="project-stock">
                <span>
                  <ToolCase size={18} />
                  <strong>{count}</strong> unidades asignadas
                </span>
              </div>
              <div className="project-actions">
                <button onClick={() => onSelect(p)}>
                  Ver inventario <ChevronRight size={15} />
                </button>
                <button onClick={() => onEdit(p)}>
                  <Pencil size={14} /> Editar
                </button>
                <button onClick={() => void onToggle(p)}>
                  {p.status === "Activa" ? "Finalizar" : "Activar"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function ProjectDetail({
  project,
  responsibleName,
  assets,
  movements,
  onBack,
  onReturn,
  onTransfer,
}: {
  project: Project;
  responsibleName: string;
  assets: Asset[];
  movements: Movement[];
  onBack: () => void;
  onReturn: () => void;
  onTransfer: () => void;
}) {
  const groups = [...new Set(assets.map((a) => a.name))].map((name) => ({
    name,
    count: assets.filter((a) => a.name === name).length,
  }));
  return (
    <>
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} /> Volver a obras
      </button>
      <div className="project-detail-head">
        <div>
          <h2>{project.name}</h2>
          <p>
            {responsibleName} ·{" "}
            <Badge tone={project.status === "Activa" ? "green" : "gray"}>{project.status}</Badge>
          </p>
        </div>
        <div className="button-group">
          <Button variant="secondary" onClick={onTransfer}>
            <ArrowRightLeft size={17} /> Trasladar
          </Button>
          <Button onClick={onReturn}>
            <ArrowLeft size={17} /> Registrar devolución
          </Button>
        </div>
      </div>
      <div className="detail-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Inventario actual</h3>
              <p>{assets.length} unidades físicas en esta obra</p>
            </div>
          </div>
          {groups.length ? (
            <div className="site-groups">
              {groups.map((g) => (
                <div key={g.name}>
                  <span className="quick-icon gray">
                    <ToolCase size={18} />
                  </span>
                  <strong>{g.name}</strong>
                  <span>
                    {g.count} {g.count === 1 ? "unidad" : "unidades"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty compact">
              <Boxes size={25} />
              <p>Esta obra no tiene herramientas asignadas.</p>
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Entradas y salidas</h3>
              <p>Movimientos recientes de la obra</p>
            </div>
          </div>
          <div className="timeline small">
            {movements.slice(0, 5).map((m) => (
              <div className="timeline-item" key={m.id}>
                <span className={`timeline-dot ${movementTone(m.type)}`} />
                <div>
                  <strong>{m.type}</strong>
                  <p>
                    {m.assetId} · {m.assetName}
                  </p>
                  <div className="movement-people-line">
                    <UserRound size={11} /> {m.deliveredBy} → {m.receivedBy}
                  </div>
                  <small>{m.date}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function ResponsiblesPage({
  responsibles,
  projects,
  onChange,
  notify,
}: {
  responsibles: Responsible[];
  projects: Project[];
  onChange: React.Dispatch<React.SetStateAction<Responsible[]>>;
  notify: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Responsible | "new" | null>(null);
  const [viewing, setViewing] = useState<Responsible | null>(null);
  const filtered = responsibles.filter((person) =>
    `${person.name} ${person.role} ${person.identification}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  const save = async (person: Responsible) => {
    const editingExisting = editing !== "new";
    const response = await apiFetch(
      editingExisting ? `/api/responsables/${person.id}` : "/api/responsables/crear",
      {
        method: editingExisting ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre_completo: person.name,
          identificacion: person.identification,
          cargo: person.role,
          telefono: person.phone,
          proyecto: person.project,
          activo: person.status === "Activo",
        }),
      },
    );
    const data = await readOptionalJson<
      { responsable?: ApiResponsible; error?: string }
    >(response);

    if (!response.ok) {
      throw new Error(
        data?.error ||
          `No se pudo ${editingExisting ? "actualizar" : "registrar"} el responsable (${response.status}).`,
      );
    }

    const saved = data?.responsable;
    if (saved) {
      person = {
        id: saved.id,
        name: person.name,
        identification: person.identification,
        role: person.role,
        phone: person.phone,
        project: person.project,
        status: person.status,
      };
    }

    onChange((current) => {
      const exists = current.some((item) => item.id === person.id);
      return exists
        ? current.map((item) => (item.id === person.id ? person : item))
        : [...current, person];
    });
    setEditing(null);
    notify(editingExisting ? "Información actualizada" : "Responsable registrado correctamente");
  };

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Responsables</h2>
          <p>Personas autorizadas para entregar, recibir y custodiar herramientas.</p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus size={17} /> Registrar responsable
        </Button>
      </div>
      <div className="responsible-stats">
        <div>
          <span className="quick-icon blue">
            <Users size={19} />
          </span>
          <p>
            <small>Total registrados</small>
            <strong>{responsibles.length}</strong>
          </p>
        </div>
        <div>
          <span className="quick-icon green">
            <Check size={19} />
          </span>
          <p>
            <small>Responsables activos</small>
            <strong>{responsibles.filter((person) => person.status === "Activo").length}</strong>
          </p>
        </div>
      </div>
      <section className="panel">
        <div className="toolbar">
          <label className="search">
            <Search size={18} />
            <input
              className="uppercase-input"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, cargo o identificación..."
            />
          </label>
          <div className="result-count">{filtered.length} responsables</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre completo</th>
                <th>Identificación</th>
                <th>Cargo</th>
                <th>Teléfono</th>
                <th>Obra asignada</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((person) => (
                <tr key={person.id}>
                  <td>
                    <div className="responsible-name">
                      <span>{initials(person.name)}</span>
                      <strong>{person.name}</strong>
                    </div>
                  </td>
                  <td>{person.identification || "—"}</td>
                  <td>
                    <strong>{person.role}</strong>
                  </td>
                  <td>{person.phone || "—"}</td>
                  <td>{person.project || "Sin asignar"}</td>
                  <td>
                    <button
                      onClick={async () => {
                        const activo = person.status !== "Activo";
                        try {
                          const response = await apiFetch(
                            `/api/responsables/${person.id}/estado`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ activo }),
                            },
                          );
                          const data = await readOptionalJson<{ error?: string }>(response);
                          if (!response.ok) {
                            throw new Error(
                              data?.error ||
                                `No se pudo cambiar el estado (${response.status}).`,
                            );
                          }
                          onChange((current) =>
                            current.map((item) =>
                              item.id === person.id
                                ? { ...item, status: activo ? "Activo" : "Inactivo" }
                                : item,
                            ),
                          );
                          notify(activo ? "Responsable activado" : "Responsable desactivado");
                        } catch (statusError) {
                          notify(
                            statusError instanceof Error
                              ? statusError.message
                              : "No se pudo cambiar el estado.",
                          );
                        }
                      }}
                    >
                      <Badge tone={person.status === "Activo" ? "green" : "gray"}>
                        {person.status}
                      </Badge>
                    </button>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button onClick={() => setViewing(person)}>
                        <Search size={14} /> Consultar
                      </button>
                      <button onClick={() => setEditing(person)}>
                        <Settings size={14} /> Editar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editing && (
        <ResponsibleFormModal
          responsible={editing === "new" ? null : editing}
          projects={projects}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
      {viewing && (
        <ResponsibleDetailModal
          responsible={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => {
            setEditing(viewing);
            setViewing(null);
          }}
        />
      )}
    </>
  );
}

function ResponsibleFormModal({
  responsible,
  projects,
  onClose,
  onSave,
}: {
  responsible: Responsible | null;
  projects: Project[];
  onClose: () => void;
  onSave: (person: Responsible) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const person: Responsible = {
      id: responsible?.id || Date.now(),
      name: String(form.get("name")),
      identification: String(form.get("identification")),
      role: String(form.get("role")),
      phone: String(form.get("phone")),
      project: String(form.get("project")),
      status: (String(form.get("status")) || "Activo") as Responsible["status"],
    };

    setSaving(true);
    setError("");
    try {
      await onSave(person);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el responsable.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal
      title={responsible ? "Editar responsable" : "Registrar responsable"}
      subtitle="Esta persona podrá seleccionarse en los movimientos de herramientas."
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="modal-body form-grid">
          <div className="form-group full">
            <label>Nombre completo *</label>
            <input
              className="uppercase-input"
              name="name"
              defaultValue={responsible?.name}
              required
              autoComplete="off"
              placeholder="Nombre y apellido"
            />
          </div>
          <div className="form-group">
            <label>Número de identificación</label>
            <input
              className="uppercase-input"
              name="identification"
              defaultValue={responsible?.identification}
              autoComplete="off"
              placeholder="Opcional"
            />
          </div>
          <div className="form-group">
            <label>Cargo *</label>
            <input
              className="uppercase-input"
              name="role"
              defaultValue={responsible?.role}
              required
              autoComplete="off"
              placeholder="Ej. Almacenista"
            />
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input
              className="uppercase-input"
              name="phone"
              defaultValue={responsible?.phone}
              autoComplete="off"
              placeholder="Opcional"
            />
          </div>
          <div className="form-group">
            <label>Obra asignada</label>
            <select name="project" defaultValue={responsible?.project}>
              <option value="">Sin asignar</option>
              <option>Bodega principal</option>
              {projects.map((project) => (
                <option key={project.id}>{project.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group full">
            <label>Estado</label>
            <select name="status" defaultValue={responsible?.status || "Activo"}>
              <option>Activo</option>
              <option>Inactivo</option>
            </select>
          </div>
          {error && (
            <p className="form-error full" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="modal-foot">
          <div>
            <ShieldCheck size={17} /> Solo las personas activas aparecen en los movimientos.
          </div>
          <span>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar responsable"}
            </Button>
          </span>
        </div>
      </form>
    </Modal>
  );
}

function ResponsibleDetailModal({
  responsible,
  onClose,
  onEdit,
}: {
  responsible: Responsible;
  onClose: () => void;
  onEdit: () => void;
}) {
  return (
    <Modal
      title="Ficha del responsable"
      subtitle="Información de contacto y asignación."
      onClose={onClose}
    >
      <div className="responsible-profile">
        <div className="responsible-profile-head">
          <span>{initials(responsible.name)}</span>
          <div>
            <h3>{responsible.name}</h3>
            <p>{responsible.role}</p>
          </div>
          <Badge tone={responsible.status === "Activo" ? "green" : "gray"}>
            {responsible.status}
          </Badge>
        </div>
        <div className="responsible-profile-grid">
          <div>
            <IdCard size={17} />
            <span>
              <small>Identificación</small>
              <strong>{responsible.identification || "No registrada"}</strong>
            </span>
          </div>
          <div>
            <Phone size={17} />
            <span>
              <small>Teléfono</small>
              <strong>{responsible.phone || "No registrado"}</strong>
            </span>
          </div>
          <div>
            <Building2 size={17} />
            <span>
              <small>Obra asignada</small>
              <strong>{responsible.project || "Sin asignar"}</strong>
            </span>
          </div>
        </div>
      </div>
      <div className="modal-foot">
        <div>Los movimientos históricos conservarán este nombre.</div>
        <span>
          <Button variant="ghost" onClick={onClose}>
            Cerrar
          </Button>
          <Button onClick={onEdit}>Editar información</Button>
        </span>
      </div>
    </Modal>
  );
}

function MovementsPage({
  movements,
  loading,
  error,
  search,
  setSearch,
}: {
  movements: Movement[];
  loading: boolean;
  error: string;
  search: string;
  setSearch: (v: string) => void;
}) {
  const [type, setType] = useState("Todos");
  const filtered = movements.filter(
    (m) =>
      (type === "Todos" || m.type === type) &&
      `${m.assetName} ${m.assetId} ${m.origin} ${m.destination} ${m.deliveredBy} ${m.receivedBy}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Historial de movimientos</h2>
          <p>Trazabilidad completa de todas las herramientas.</p>
        </div>
        <Button variant="secondary">
          <ClipboardList size={17} /> Exportar registro
        </Button>
      </div>
      <section className="panel">
        <div className="toolbar">
          <label className="search">
            <Search size={18} />
            <input
              className="uppercase-input"
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar herramienta, código, obra o responsable..."
            />
          </label>
          <label className="select-control">
            <SlidersHorizontal size={16} />
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Todos</option>
              <option>Préstamo</option>
              <option>Devolución</option>
              <option>Traslado</option>
              <option>Mantenimiento</option>
              <option>Cambio de estado</option>
            </select>
          </label>
          <label className="select-control">
            <Clock3 size={16} />
            <select>
              <option>Últimos 30 días</option>
              <option>Este mes</option>
              <option>Este año</option>
            </select>
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo de movimiento</th>
                <th>Herramienta</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Entrega</th>
                <th>Recibe</th>
              </tr>
            </thead>
            <tbody>
              {error && (
                <tr>
                  <td colSpan={7} role="alert">{error}</td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={7}>Cargando historial...</td>
                </tr>
              )}
              {!loading && !error && !filtered.length && (
                <tr>
                  <td colSpan={7}>No hay movimientos que coincidan con los filtros.</td>
                </tr>
              )}
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td>{m.date}</td>
                  <td>
                    <Badge tone={movementTone(m.type)}>{m.type}</Badge>
                  </td>
                  <td>
                    <strong>{m.assetName}</strong>
                  </td>
                  <td>{m.origin}</td>
                  <td>
                    <strong>{m.destination}</strong>
                  </td>
                  <td>
                    <div className="person-cell">
                      <span>{initials(m.deliveredBy)}</span>
                      {m.deliveredBy}
                    </div>
                  </td>
                  <td>
                    <div className="person-cell">
                      <span>{initials(m.receivedBy)}</span>
                      {m.receivedBy}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function MovementModal({
  flow,
  source,
  destination,
  setDestination,
  projects,
  assets,
  responsibles,
  selectedIds,
  toggle,
  saving,
  onClose,
  onConfirm,
}: {
  flow: "dispatch" | "return" | "transfer";
  source: string;
  destination: string;
  setDestination: (v: string) => void;
  projects: Project[];
  assets: Asset[];
  responsibles: Responsible[];
  selectedIds: string[];
  toggle: (id: string) => void;
  saving: boolean;
  onClose: () => void;
  onConfirm: (details: MovementDetails) => void | Promise<void>;
}) {
  const [dispatchSearch, setDispatchSearch] = useState("");
  const [dispatchCategory, setDispatchCategory] = useState("Todas");
  const [deliveredBy, setDeliveredBy] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [movementDate, setMovementDate] = useState(new Date().toISOString().slice(0, 10));
  const [observations, setObservations] = useState("");
  const [accessoriesVerified, setAccessoriesVerified] = useState(false);
  const title =
    flow === "dispatch"
      ? "Nuevo despacho"
      : flow === "return"
        ? `Devolución · ${source}`
        : `Traslado desde ${source}`;
  const ready =
    selectedIds.length > 0 &&
    (flow === "return" || destination) &&
    deliveredBy &&
    receivedBy &&
    movementDate &&
    accessoriesVerified;
  const details = {
    deliveredBy,
    receivedBy,
    movementDate,
    observations,
    accessoriesVerified,
  };
  const normalizedSearch = dispatchSearch.trim().toLowerCase();
  const filteredAssets = assets.filter(
    (asset) =>
      (dispatchCategory === "Todas" || asset.category === dispatchCategory) &&
      (!normalizedSearch ||
        `${asset.id} ${asset.name} ${asset.brand} ${asset.model} ${asset.serial}`
          .toLowerCase()
          .includes(normalizedSearch)),
  );
  const selectedAssets = assets.filter((asset) => selectedIds.includes(asset.id));

  if (flow === "dispatch") {
    return (
      <Modal
        title={title}
        subtitle="Busca y selecciona las unidades exactas que saldrán de bodega."
        onClose={onClose}
        wide
      >
        <div className="dispatch-route">
          <div>
            <span>ORIGEN</span>
            <strong>
              <Warehouse size={16} /> Bodega principal
            </strong>
          </div>
          <ArrowRight size={18} />
          <div className="form-group">
            <label>OBRA DE DESTINO</label>
            <select value={destination} onChange={(e) => setDestination(e.target.value)}>
              <option value="">Seleccionar una obra...</option>
              {projects.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
        <MovementPeopleFields
          responsibles={responsibles}
          deliveredBy={deliveredBy}
          receivedBy={receivedBy}
          movementDate={movementDate}
          observations={observations}
          accessoriesVerified={accessoriesVerified}
          setDeliveredBy={setDeliveredBy}
          setReceivedBy={setReceivedBy}
          setMovementDate={setMovementDate}
          setObservations={setObservations}
          setAccessoriesVerified={setAccessoriesVerified}
        />
        <div className="dispatch-builder">
          <section className="dispatch-search-panel">
            <div className="dispatch-column-head">
              <div>
                <span className="step-number">1</span>
                <strong>Buscar herramientas</strong>
              </div>
              <small>{assets.length} disponibles</small>
            </div>
            <label className="dispatch-search">
              <Search size={19} />
              <input
                className="uppercase-input"
                autoFocus
                autoComplete="off"
                value={dispatchSearch}
                onChange={(e) => setDispatchSearch(e.target.value)}
                placeholder="Nombre, código, marca, modelo o serial..."
              />
              {dispatchSearch && (
                <button onClick={() => setDispatchSearch("")}>
                  <X size={16} />
                </button>
              )}
            </label>
            <div className="category-chips">
              {["Todas", ...new Set(assets.map((asset) => asset.category))].map((item) => (
                <button
                  key={item}
                  className={dispatchCategory === item ? "active" : ""}
                  onClick={() => setDispatchCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="dispatch-results">
              {filteredAssets.map((asset) => {
                const selected = selectedIds.includes(asset.id);
                return (
                  <article key={asset.id} className={selected ? "is-selected" : ""}>
                    <AssetThumbnail asset={asset} />
                    <div>
                      <span>{asset.id}</span>
                      <strong>{asset.name}</strong>
                      <small>
                        {asset.brand} · {asset.model} · S/N {asset.serial}
                      </small>
                    </div>
                    <Badge tone="green">Disponible</Badge>
                    <button
                      className={selected ? "added-button" : "add-button"}
                      onClick={() => toggle(asset.id)}
                    >
                      {selected ? <Check size={15} /> : <Plus size={15} />}
                      {selected ? "Agregada" : "Agregar"}
                    </button>
                  </article>
                );
              })}
              {!filteredAssets.length && (
                <div className="dispatch-empty">
                  <Search size={25} />
                  <strong>No encontramos herramientas disponibles</strong>
                  <p>Prueba con otro nombre, código, marca o serial.</p>
                </div>
              )}
            </div>
          </section>
          <aside className="dispatch-cart">
            <div className="dispatch-column-head">
              <div>
                <span className="step-number">2</span>
                <strong>Lista de despacho</strong>
              </div>
              <Badge tone="blue">{selectedIds.length}</Badge>
            </div>
            <div className="dispatch-cart-list">
              {selectedAssets.length ? (
                selectedAssets.map((asset) => (
                  <article key={asset.id}>
                    <AssetThumbnail asset={asset} />
                    <div>
                      <strong>{asset.name}</strong>
                      <span>{asset.id}</span>
                      <small>{accessoriesFor(asset)} </small>
                    </div>
                    <button onClick={() => toggle(asset.id)} aria-label={`Quitar ${asset.id}`}>
                      <X size={16} />
                    </button>
                  </article>
                ))
              ) : (
                <div className="cart-empty">
                  <ClipboardList size={28} />
                  <strong>Lista vacía</strong>
                  <p>Las herramientas que agregues aparecerán aquí.</p>
                </div>
              )}
            </div>
            <div className="dispatch-summary">
              <span>
                Unidades seleccionadas <strong>{selectedIds.length}</strong>
              </span>
              <span>
                Destino <strong>{destination || "Sin seleccionar"}</strong>
              </span>
            </div>
          </aside>
        </div>
        <div className="modal-foot">
          <div>
            <ShieldCheck size={17} /> Cada unidad cambiará de ubicación automáticamente.
          </div>
          <span>
            <Button variant="ghost" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button disabled={!ready || saving} onClick={() => onConfirm(details)}>
              {saving ? "Guardando..." : "Confirmar despacho"} {!saving && <ArrowRight size={16} />}
            </Button>
          </span>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title={title}
      subtitle="Selecciona las unidades físicas que participarán en el movimiento."
      onClose={onClose}
      wide
    >
      <div className="flow-steps">
        <span className="done">
          <b>1</b> Ruta
        </span>
        <i />
        <span className={destination || flow === "return" ? "done" : ""}>
          <b>2</b> Herramientas
        </span>
        <i />
        <span>
          <b>3</b> Confirmar
        </span>
      </div>
      <div className="modal-body">
        {flow !== "return" && (
          <div className="form-group">
            <label>Trasladar hacia</label>
            <select value={destination} onChange={(e) => setDestination(e.target.value)}>
              <option value="">Seleccionar una obra...</option>
              {projects.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}
        <MovementPeopleFields
          responsibles={responsibles}
          deliveredBy={deliveredBy}
          receivedBy={receivedBy}
          movementDate={movementDate}
          observations={observations}
          accessoriesVerified={accessoriesVerified}
          setDeliveredBy={setDeliveredBy}
          setReceivedBy={setReceivedBy}
          setMovementDate={setMovementDate}
          setObservations={setObservations}
          setAccessoriesVerified={setAccessoriesVerified}
        />
        <div className="selection-head">
          <div>
            <label>Unidades disponibles</label>
            <p>
              {assets.length} unidades en {source}
            </p>
          </div>
          <Badge tone="blue">{selectedIds.length} seleccionadas</Badge>
        </div>
        <div className="asset-selector">
          {assets.map((a) => (
            <label key={a.id} className={selectedIds.includes(a.id) ? "selected" : ""}>
              <input
                type="checkbox"
                checked={selectedIds.includes(a.id)}
                onChange={() => toggle(a.id)}
              />
              <span className="custom-check">
                {selectedIds.includes(a.id) && <Check size={14} />}
              </span>
              <span className="quick-icon gray">
                <ToolCase size={18} />
              </span>
              <span>
                <strong>
                  {a.id} · {a.name}
                </strong>
                <small>
                  {a.brand} {a.model} · {a.status}
                </small>
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="modal-foot">
        <div>
          <ShieldCheck size={17} /> Se registrará la trazabilidad de cada unidad.
        </div>
        <span>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button disabled={!ready || saving} onClick={() => onConfirm(details)}>
            {saving ? "Guardando..." : "Confirmar movimiento"} {!saving && <ArrowRight size={16} />}
          </Button>
        </span>
      </div>
    </Modal>
  );
}

function AssetThumbnail({ asset }: { asset: Asset }) {
  return (
    <div className="asset-thumbnail">
      {asset.photos[0] ? <img src={asset.photos[0].url} alt="" /> : <ToolCase size={20} />}
    </div>
  );
}

function MovementPeopleFields({
  responsibles,
  deliveredBy,
  receivedBy,
  movementDate,
  observations,
  accessoriesVerified,
  setDeliveredBy,
  setReceivedBy,
  setMovementDate,
  setObservations,
  setAccessoriesVerified,
}: {
  responsibles: Responsible[];
  deliveredBy: string;
  receivedBy: string;
  movementDate: string;
  observations: string;
  accessoriesVerified: boolean;
  setDeliveredBy: (value: string) => void;
  setReceivedBy: (value: string) => void;
  setMovementDate: (value: string) => void;
  setObservations: (value: string) => void;
  setAccessoriesVerified: (value: boolean) => void;
}) {
  return (
    <div className="movement-meta-form">
      <SearchableResponsibleSelect
        label="Responsable que entrega"
        value={deliveredBy}
        responsibles={responsibles}
        onChange={setDeliveredBy}
      />
      <SearchableResponsibleSelect
        label="Responsable que recibe"
        value={receivedBy}
        responsibles={responsibles}
        onChange={setReceivedBy}
      />
      <div className="form-group">
        <label>Fecha del movimiento</label>
        <input
          type="date"
          value={movementDate}
          onChange={(e) => setMovementDate(e.target.value)}
          autoComplete="off"
        />
      </div>
      <label className="accessory-check">
        <input
          type="checkbox"
          checked={accessoriesVerified}
          onChange={(e) => setAccessoriesVerified(e.target.checked)}
        />
        <span className="custom-check">{accessoriesVerified && <Check size={14} />}</span>
        <span>
          <strong>Accesorios verificados</strong>
          <small>Se entrega y recibe el conjunto completo</small>
        </span>
      </label>
      <div className="form-group movement-observations">
        <label>Observaciones</label>
        <input
          className="uppercase-input"
          autoComplete="off"
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          placeholder="Novedades o comentarios del movimiento (opcional)"
        />
      </div>
    </div>
  );
}

function SearchableResponsibleSelect({
  label,
  value,
  responsibles,
  onChange,
  error,
}: {
  label: string;
  value: string;
  responsibles: Responsible[];
  onChange: (value: string) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const filtered = responsibles.filter((person) =>
    `${person.name} ${person.role} ${person.project}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="responsible-select form-group">
      <label>{label}</label>
      <div>
        <UserRound size={15} />
        <input
          className="uppercase-input"
          autoComplete="off"
          value={open ? query : value}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange("");
          }}
          placeholder="Buscar y seleccionar..."
        />
        <ChevronDown size={14} />
        {open && (
          <div className="responsible-options">
            {filtered.map((person) => (
              <button
                key={person.id}
                onMouseDown={() => {
                  onChange(person.name);
                  setQuery("");
                  setOpen(false);
                }}
              >
                <span className="avatar">{initials(person.name)}</span>
                <span>
                  <strong>{person.name}</strong>
                  <small>
                    {person.role} · {person.project || "Sin obra"}
                    {person.status === "Inactivo" ? " · Inactivo" : ""}
                  </small>
                </span>
                {value === person.name && <Check size={15} />}
              </button>
            ))}
            {!filtered.length && <p>No se encontraron responsables.</p>}
          </div>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function accessoriesFor(asset: Asset) {
  if (asset.name.toLowerCase().includes("taladro")) return "Accesorios: estuche y empuñadura";
  if (asset.name.toLowerCase().includes("pulidora")) return "Accesorios: guarda y llave";
  if (asset.category === "Seguridad") return "Accesorios: eslinga y mosquetón";
  return "Accesorios verificados";
}

function PhotoUploadModal({
  novelty,
  onClose,
  onSave,
}: {
  novelty: boolean;
  onClose: () => void;
  onSave: (upload: PhotoUpload) => Promise<AssetPhoto>;
}) {
  const [files, setFiles] = useState<{ file: File; description: string }[]>([]);
  const [kind, setKind] = useState<AssetPhoto["kind"]>(novelty ? "Novedad" : "General");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const allDescribed = files.length > 0 && files.every((item) => item.description.trim());

  const save = async () => {
    setSaving(true);
    setError("");

    try {
      for (const item of files) {
        await onSave({ ...item, kind });
        setFiles((current) => current.filter((entry) => entry.file !== item.file));
      }
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudieron guardar las fotografías.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={novelty ? "Registrar novedad fotográfica" : "Agregar fotografía"}
      subtitle={
        novelty
          ? "Documenta daños, desgaste o una intervención de mantenimiento."
          : "Agrega evidencia visual a la hoja de vida."
      }
      onClose={onClose}
    >
      <div className="modal-body photo-upload-form">
        <label className="upload-zone upload-zone-compact">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) =>
              setFiles((current) => [
                ...current,
                ...Array.from(e.target.files || []).map((file) => ({ file, description: "" })),
              ])
            }
          />
          <span>
            <Upload size={23} />
          </span>
          <strong>{files.length ? "Agregar más fotografías" : "Seleccionar fotografías"}</strong>
          <p>Selección múltiple · JPG, PNG o WEBP</p>
        </label>
        {files.length > 0 && (
          <div className="upload-batch">
            {files.map((item, index) => (
              <div key={`${item.file.name}-${index}`}>
                <img src={URL.createObjectURL(item.file)} alt="" />
                <label>
                  <span>Descripción de la fotografía {index + 1}</span>
                  <input
                    className="uppercase-input"
                    autoComplete="off"
                    value={item.description}
                    onChange={(e) =>
                      setFiles((current) =>
                        current.map((entry, currentIndex) =>
                          currentIndex === index
                            ? { ...entry, description: e.target.value }
                            : entry,
                        ),
                      )
                    }
                    placeholder="Describe lo que se observa..."
                  />
                </label>
                <button
                  onClick={() =>
                    setFiles((current) =>
                      current.filter((_, currentIndex) => currentIndex !== index),
                    )
                  }
                  aria-label="Quitar fotografía"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="form-group">
          <label>Tipo de fotografía</label>
          <select
            value={kind}
            disabled={novelty}
            onChange={(e) => setKind(e.target.value)}
          >
            <option>General</option>
            <option>Identificación</option>
            <option>Accesorios</option>
            <option>Novedad</option>
          </select>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="modal-foot">
        <div>
          <Camera size={17} /> La imagen quedará vinculada a esta unidad.
        </div>
        <span>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            disabled={!allDescribed || saving}
            onClick={save}
          >
            {saving
              ? "Guardando..."
              : `Guardar ${files.length || ""} ${files.length === 1 ? "fotografía" : "fotografías"}`}
          </Button>
        </span>
      </div>
    </Modal>
  );
}

function NewAssetModal({
  onClose,
  categories,
  initialGroup,
  onSave,
}: {
  onClose: () => void;
  categories: InventoryCategoryOption[];
  initialGroup: InventoryGroup | null;
  onSave: (asset: Asset, categoryId: number | null) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const categoryIdValue = String(f.get("categoryId") || "");
    const categoryId = categoryIdValue ? Number(categoryIdValue) : null;
    const asset: Asset = {
      id: uppercaseToolValue(String(f.get("id"))),
      name: uppercaseToolValue(String(f.get("name"))),
      category: categories.find((category) => category.id === categoryId)?.name ?? "Sin categoría",
      brand: uppercaseToolValue(String(f.get("brand"))),
      model: uppercaseToolValue(String(f.get("model"))),
      serial: uppercaseToolValue(String(f.get("serial"))),
      acquired: String(f.get("date")),
      location: "Bodega principal",
      status: "Disponible",
      photos: [],
    };

    setSaving(true);
    setError("");
    try {
      await onSave(asset, categoryId);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Ocurrió un error inesperado al guardar la herramienta.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal
      title="Registrar nueva herramienta"
      subtitle="Crea la hoja de vida de una unidad física."
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="modal-body form-grid">
          <div className="form-group full">
            <label>Tipo de herramienta</label>
            <input
              className="uppercase-input"
              name="name"
              required
              autoCapitalize="characters"
              autoComplete="off"
              readOnly={initialGroup !== null}
              defaultValue={initialGroup?.name ?? ""}
              placeholder="Ej. Taladro rotomartillo"
            />
          </div>
          <div className="form-group">
            <label>Código interno</label>
            <input
              className="uppercase-input"
              name="id"
              required
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="RT-006"
            />
          </div>
          <div className="form-group">
            <label>Categoría</label>
            <select
              name="categoryId"
              defaultValue={
                initialGroup
                  ? (initialGroup.categoryId?.toString() ?? "")
                  : (categories[0]?.id.toString() ?? "")
              }
              disabled={initialGroup !== null}
            >
              <option value="">Sin categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {initialGroup && (
              <input
                type="hidden"
                name="categoryId"
                value={initialGroup.categoryId?.toString() ?? ""}
              />
            )}
          </div>
          <div className="form-group">
            <label>Marca</label>
            <input
              className="uppercase-input"
              name="brand"
              required
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="Bosch"
            />
          </div>
          <div className="form-group">
            <label>Modelo</label>
            <input
              className="uppercase-input"
              name="model"
              required
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="GBH 2-26"
            />
          </div>
          <div className="form-group">
            <label>Número de serie</label>
            <input
              className="uppercase-input"
              name="serial"
              required
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="12350"
            />
          </div>
          <div className="form-group">
            <label>Fecha de adquisición</label>
            <input name="date" type="date" required autoComplete="off" />
          </div>
          {error && (
            <p className="form-error full" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="modal-foot">
          <div>
            <ShieldCheck size={17} /> Ingresará como disponible en bodega.
          </div>
          <span>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar herramienta"}
            </Button>
          </span>
        </div>
      </form>
    </Modal>
  );
}

function NewProjectModal({
  onClose,
  onSave,
  responsibles,
  project,
}: {
  onClose: () => void;
  onSave: (values: ProjectFormValues) => Promise<void>;
  responsibles: Responsible[];
  project: Project | null;
}) {
  const [manager, setManager] = useState("");
  const [managerError, setManagerError] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!project) {
      setManager("");
      return;
    }

    const responsible = responsibles.find(
      (person) => String(person.id) === project.responsibleId,
    );
    if (responsible) setManager(responsible.name);
  }, [project, responsibles]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const responsible = responsibles.find((person) => person.name === manager);
    if (!responsible) {
      setManagerError(true);
      return;
    }

    const f = new FormData(e.currentTarget);
    setSaving(true);
    setSaveError("");
    try {
      await onSave({
        name: String(f.get("name")),
        responsibleId: String(responsible.id),
      });
    } catch (error) {
      console.error("Error guardando obra:", error);
      setSaveError(error instanceof Error ? error.message : "No se pudo guardar la obra.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal
      title={project ? "Editar obra" : "Crear nueva obra"}
      subtitle={
        project
          ? "Actualiza el nombre o responsable de la obra."
          : "Registra una nueva ubicación para asignar herramientas."
      }
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="modal-body form-grid">
          <div className="form-group full">
            <label>Nombre de la obra</label>
            <input
              className="uppercase-input"
              name="name"
              required
              defaultValue={project?.name}
              placeholder="Ej. Parque Central"
              autoComplete="off"
            />
          </div>
          <SearchableResponsibleSelect
            label="Responsable"
            value={manager}
            responsibles={responsibles}
            onChange={(value) => {
              setManager(value);
              if (value) setManagerError(false);
            }}
            error={
              managerError
                ? responsibles.length
                  ? "Selecciona un responsable de la lista."
                  : "No hay responsables registrados para asignar."
                : undefined
            }
          />
          {saveError && (
            <p className="form-error full" role="alert">
              {saveError}
            </p>
          )}
        </div>
        <div className="modal-foot">
          <div>
            <ShieldCheck size={17} />{" "}
            {project ? "Los cambios se guardarán en la base de datos." : "La obra se creará activa."}
          </div>
          <span>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : project ? "Guardar cambios" : "Crear obra"}
            </Button>
          </span>
        </div>
      </form>
    </Modal>
  );
}
