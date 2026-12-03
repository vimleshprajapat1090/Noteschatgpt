import { ChangeEvent, PointerEvent as ReactPointerEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BoxSelect,
  Check,
  ChevronDown,
  Circle,
  CircleDot,
  Cloud,
  Copy,
  Download,
  Eraser,
  FileImage,
  FilePlus2,
  FileText,
  FolderOpen,
  Grid3X3,
  Hand,
  Highlighter,
  ImagePlus,
  Import,
  Layers3,
  LayoutTemplate,
  LockKeyhole,
  Menu,
  Minus,
  MoreHorizontal,
  MousePointer2,
  MoveDiagonal2,
  NotebookTabs,
  PanelLeftClose,
  PanelRight,
  PanelRightClose,
  Pencil,
  PenLine,
  Plus,
  Presentation,
  Redo2,
  RotateCcw,
  Search,
  Settings2,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Square,
  SquareDashedMousePointer,
  StickyNote,
  Tag,
  TextCursorInput,
  Undo2,
  UploadCloud,
  WandSparkles,
  X,
  ZoomIn,
} from "lucide-react";

type ToolId =
  | "select"
  | "pen"
  | "highlighter"
  | "eraser"
  | "lasso"
  | "picture"
  | "text"
  | "shape"
  | "laser"
  | "ruler"
  | "zoom"
  | "grid"
  | "layers"
  | "templates"
  | "overview"
  | "settings";

type PenType = "Fountain Pen" | "Calligraphy Pen" | "Soft Point Pen" | "Ballpoint Pen" | "Pencil";
type EraserMode = "Stroke Eraser" | "Pixel Eraser" | "Selection Eraser";
type PalmRejectionMode = "Off" | "Standard" | "Strict";
type PanelId = "pen" | "highlighter" | "eraser" | "laser" | "shape" | "templates" | "overview" | "settings" | "import" | null;
type TemplateId = "blank" | "ruled" | "grid" | "dotted" | "cornell" | "music" | "planner";

type Point = { x: number; y: number };
type Stroke = {
  points: Point[];
  color: string;
  width: number;
  opacity: number;
  mode: "ink" | "highlight" | "laser";
  laserMode?: "Line" | "Dot";
};
type ShapeMark = {
  shape: string;
  start: Point;
  end: Point;
  color: string;
  width: number;
};
type ImportedAsset = { kind: "picture" | "file"; name: string; src?: string };
type TextMark = { text: string; x: number; y: number; color: string; size: number };
type PageData = { strokes: Stroke[]; shapes: ShapeMark[]; textMarks?: TextMark[]; template: TemplateId };

type IconType = typeof Pencil;

const palette = ["#eef5ff", "#62d6ff", "#fd8a75", "#a8e66d", "#b29aff", "#f3c86a", "#f08ab0"];

const tabs = [
  { name: "My notes", color: "#62d6ff", locked: false },
  { name: "Pinned", color: "#f3c86a", locked: false },
  { name: "Recent edits", color: "#a8e66d", locked: false },
  { name: "Quick capture", color: "#b29aff", locked: false },
];

const pageLabels = ["Start here", "Untitled note", "Ideas", "Checklist", "Archive"];

const toolGroups: Array<{ id: ToolId; label: string; icon: IconType; panel?: PanelId }> = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "pen", label: "Pen", icon: PenLine, panel: "pen" },
  { id: "highlighter", label: "Highlighter", icon: Highlighter, panel: "highlighter" },
  { id: "eraser", label: "Eraser", icon: Eraser, panel: "eraser" },
  { id: "lasso", label: "Lasso", icon: BoxSelect },
  { id: "picture", label: "Picture", icon: ImagePlus },
  { id: "text", label: "Text", icon: TextCursorInput },
  { id: "shape", label: "Shape", icon: Shapes, panel: "shape" },
  { id: "laser", label: "Laser pointer", icon: WandSparkles, panel: "laser" },
  { id: "ruler", label: "Ruler", icon: MoveDiagonal2 },
  { id: "zoom", label: "Zoom", icon: ZoomIn },
  { id: "grid", label: "Grid", icon: Grid3X3 },
];

const templates: Array<{ id: TemplateId; name: string; meta: string; className: string }> = [
  { id: "blank", name: "Blank", meta: "Clean canvas", className: "template-blank" },
  { id: "ruled", name: "Ruled", meta: "For writing", className: "template-ruled" },
  { id: "grid", name: "Grid", meta: "Square study grid", className: "template-grid" },
  { id: "dotted", name: "Dotted", meta: "Bullet journals", className: "template-dotted" },
  { id: "cornell", name: "Cornell", meta: "Study notes", className: "template-cornell" },
  { id: "music", name: "Music", meta: "Five-line stave", className: "template-music" },
  { id: "planner", name: "Planner", meta: "Week at a glance", className: "template-planner" },
];

function IconButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
  className = "",
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`icon-button ${active ? "is-active" : ""} ${className}`}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" className={`toggle ${value ? "is-on" : ""}`} onClick={() => onChange(!value)} aria-pressed={value}>
      <span />
    </button>
  );
}

function SliderRow({
  label,
  value,
  suffix,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  suffix: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="slider-row">
      <div className="slider-label">
        <span>{label}</span>
        <strong>{value.toFixed(step < 1 ? 2 : 0)}{suffix}</strong>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}

function ColorSwatches({ value, onChange, compact = false }: { value: string; onChange: (color: string) => void; compact?: boolean }) {
  return (
    <div className={`color-swatches ${compact ? "is-compact" : ""}`}>
      {palette.map((color) => (
        <button
          key={color}
          type="button"
          className={`color-swatch ${value === color ? "is-selected" : ""}`}
          style={{ background: color }}
          onClick={() => onChange(color)}
          aria-label={`Choose ${color}`}
        >
          {value === color ? <Check size={13} strokeWidth={3} /> : null}
        </button>
      ))}
      <label className="color-swatch is-custom" aria-label="Choose custom color" title="Choose custom color">
        <Plus size={14} />
        <input type="color" value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
    </div>
  );
}

function PanelHeader({ eyebrow, title, onClose }: { eyebrow?: string; title: string; onClose: () => void }) {
  return (
    <div className="panel-header">
      <div>
        {eyebrow ? <span className="panel-eyebrow">{eyebrow}</span> : null}
        <h3>{title}</h3>
      </div>
      <button type="button" className="panel-close" onClick={onClose} aria-label="Close panel"><X size={16} /></button>
    </div>
  );
}

function PenPanel({
  penType,
  setPenType,
  thickness,
  setThickness,
  pressure,
  setPressure,
  stabilization,
  setStabilization,
  fingerSmoothing,
  setFingerSmoothing,
  color,
  setColor,
  onClose,
}: {
  penType: PenType;
  setPenType: (value: PenType) => void;
  thickness: number;
  setThickness: (value: number) => void;
  pressure: number;
  setPressure: (value: number) => void;
  stabilization: number;
  setStabilization: (value: number) => void;
  fingerSmoothing: number;
  setFingerSmoothing: (value: number) => void;
  color: string;
  setColor: (value: string) => void;
  onClose: () => void;
}) {
  const penOptions: Array<{ name: PenType; icon: string }> = [
    { name: "Fountain Pen", icon: "╱" },
    { name: "Calligraphy Pen", icon: "▰" },
    { name: "Soft Point Pen", icon: "●" },
    { name: "Ballpoint Pen", icon: "•" },
    { name: "Pencil", icon: "△" },
  ];

  return (
    <section className="tool-panel panel-pen">
      <PanelHeader eyebrow="Brush library" title={penType} onClose={onClose} />
      <div className="pen-preview"><span className="pen-stroke" style={{ background: color, height: Math.max(2, thickness / 2) }} /><span className="pen-preview-label">Pressure responsive</span></div>
      <div className="pen-options">
        {penOptions.map((pen) => (
          <button key={pen.name} type="button" className={`pen-option ${penType === pen.name ? "is-selected" : ""}`} onClick={() => setPenType(pen.name)}>
            <span className="pen-glyph">{pen.icon}</span>
            <span>{pen.name.replace(" Pen", "")}</span>
          </button>
        ))}
      </div>
      <SliderRow label="Pressure sensitivity" value={pressure} suffix="%" min={0} max={100} onChange={setPressure} />
      <SliderRow label="Thickness" value={thickness} suffix=" mm" min={0.5} max={8} step={0.5} onChange={setThickness} />
      <SliderRow label="Stroke stabilization" value={stabilization} suffix="%" min={0} max={100} onChange={setStabilization} />
      <SliderRow label="Finger smoothing" value={fingerSmoothing} suffix="%" min={0} max={100} onChange={setFingerSmoothing} />
      <div className="panel-field"><div className="field-label">Colour</div><ColorSwatches value={color} onChange={setColor} /></div>
      <button type="button" className="panel-action" onClick={onClose}>Add to pen box <Plus size={15} /></button>
    </section>
  );
}

function HighlighterPanel({
  thickness,
  setThickness,
  color,
  setColor,
  straightLine,
  setStraightLine,
  orthogonal,
  setOrthogonal,
  onClose,
}: {
  thickness: number;
  setThickness: (value: number) => void;
  color: string;
  setColor: (value: string) => void;
  straightLine: boolean;
  setStraightLine: (value: boolean) => void;
  orthogonal: boolean;
  setOrthogonal: (value: boolean) => void;
  onClose: () => void;
}) {
  return (
    <section className="tool-panel panel-highlighter">
      <PanelHeader eyebrow="Markup tool" title="Highlighter" onClose={onClose} />
      <div className="highlighter-hero"><span className="highlighter-tip" style={{ background: color }} /><span className="highlighter-scribble" style={{ borderColor: color }} /></div>
      <SliderRow label="Thickness" value={thickness} suffix=" mm" min={2} max={18} step={1} onChange={setThickness} />
      <div className="switch-row"><div><span>Draw straight line</span><small>Snap your reading highlights</small></div><Toggle value={straightLine} onChange={setStraightLine} /></div>
      <div className="switch-row"><div><span>Horizontal / vertical drawing</span><small>Keep marks perfectly aligned</small></div><Toggle value={orthogonal} onChange={setOrthogonal} /></div>
      <div className="panel-field"><div className="field-label">Colour</div><ColorSwatches value={color} onChange={setColor} /></div>
      <button type="button" className="panel-action" onClick={onClose}>Save highlighter preset <Check size={15} /></button>
    </section>
  );
}

function EraserPanel({ mode, setMode, onClose }: { mode: EraserMode; setMode: (value: EraserMode) => void; onClose: () => void }) {
  return (
    <section className="tool-panel panel-eraser">
      <PanelHeader eyebrow="Edit strokes" title="Eraser" onClose={onClose} />
      <div className="eraser-options">
        {(["Stroke Eraser", "Pixel Eraser", "Selection Eraser"] as EraserMode[]).map((item, index) => (
          <button type="button" key={item} className={`eraser-option ${mode === item ? "is-selected" : ""}`} onClick={() => setMode(item)}>
            <span className={`eraser-icon eraser-icon-${index}`}><Eraser size={20} /></span>
            <span><strong>{item}</strong><small>{index === 0 ? "Remove whole strokes" : index === 1 ? "Erase by pixel" : "Select an area"}</small></span>
            {mode === item ? <Check size={16} /> : null}
          </button>
        ))}
      </div>
      <div className="eraser-tip"><Sparkles size={15} /><span>Tip: use two fingers to pan while erasing.</span></div>
    </section>
  );
}

function LaserPanel({
  mode,
  setMode,
  thickness,
  setThickness,
  duration,
  setDuration,
  color,
  setColor,
  onClose,
}: {
  mode: "Line" | "Dot";
  setMode: (value: "Line" | "Dot") => void;
  thickness: number;
  setThickness: (value: number) => void;
  duration: number;
  setDuration: (value: number) => void;
  color: string;
  setColor: (value: string) => void;
  onClose: () => void;
}) {
  return (
    <section className="tool-panel panel-laser">
      <PanelHeader eyebrow="Presentation mode" title="Laser pointer" onClose={onClose} />
      <div className="laser-modes">
        <button type="button" className={mode === "Line" ? "is-selected" : ""} onClick={() => setMode("Line")}><span className="laser-line-preview" style={{ background: color }} /><strong>Line</strong></button>
        <button type="button" className={mode === "Dot" ? "is-selected" : ""} onClick={() => setMode("Dot")}><span className="laser-dot-preview" style={{ background: color }} /><strong>Dot</strong></button>
      </div>
      <SliderRow label="Thickness" value={thickness} suffix=" mm" min={0.2} max={4} step={0.1} onChange={setThickness} />
      <SliderRow label="Duration" value={duration} suffix=" s" min={1} max={10} onChange={setDuration} />
      <div className="panel-field"><div className="field-label">Colour</div><ColorSwatches value={color} onChange={setColor} compact /></div>
      <button type="button" className="panel-action panel-action-red" onClick={onClose}>Start presenting <Presentation size={15} /></button>
    </section>
  );
}

function ShapePanel({ onSelect, onClose }: { onSelect: (shape: string) => void; onClose: () => void }) {
  const shapes = [
    { name: "Line", icon: <Minus size={20} /> },
    { name: "Arrow", icon: <ArrowRight size={20} /> },
    { name: "Rectangle", icon: <Square size={20} /> },
    { name: "Circle", icon: <Circle size={20} /> },
    { name: "Triangle", icon: <span className="triangle-icon" /> },
    { name: "Cloud", icon: <Cloud size={20} /> },
  ];
  return (
    <section className="tool-panel panel-shape">
      <PanelHeader eyebrow="Drawing library" title="Shapes" onClose={onClose} />
      <div className="shape-grid">{shapes.map((shape) => <button type="button" key={shape.name} onClick={() => onSelect(shape.name)}><span>{shape.icon}</span><small>{shape.name}</small></button>)}</div>
      <div className="shape-footer"><span>Stroke</span><span className="stroke-demo" /><span>Fill</span><span className="fill-demo" /></div>
    </section>
  );
}

function TemplatePanel({ activeTemplate, onSelect, onClose }: { activeTemplate: TemplateId; onSelect: (id: TemplateId) => void; onClose: () => void }) {
  return (
    <section className="tool-panel panel-templates">
      <PanelHeader eyebrow="Page library" title="Blank page templates" onClose={onClose} />
      <div className="template-grid">{templates.map((template) => <button type="button" key={template.id} className={activeTemplate === template.id ? "is-selected" : ""} onClick={() => onSelect(template.id)}><span className={`template-preview ${template.className}`} /> <strong>{template.name}</strong><small>{template.meta}</small>{activeTemplate === template.id ? <Check size={13} /> : null}</button>)}</div>
      <button type="button" className="panel-action" onClick={onClose}>Use this template <ArrowRight size={15} /></button>
    </section>
  );
}

function OverviewPanel({ activePage, pageCount, onPageChange, onClose }: { activePage: number; pageCount: number; onPageChange: (page: number) => void; onClose: () => void }) {
  return (
    <section className="tool-panel panel-overview">
      <PanelHeader eyebrow="Document map" title="Document overview" onClose={onClose} />
      <div className="overview-summary"><span className="overview-count">{pageCount}</span><span>pages in <strong>My notes</strong><small>Last edited just now</small></span></div>
      <div className="overview-pages">{Array.from({ length: Math.min(pageCount, 12) }, (_, index) => index + 1).map((page) => <button type="button" key={page} className={activePage === page ? "is-selected" : ""} onClick={() => onPageChange(page)}><span className="overview-paper"><i /><i /><i /></span><span>Page {page}</span></button>)}</div>
      <button type="button" className="panel-action" onClick={onClose}>Open page manager <PanelRight size={15} /></button>
    </section>
  );
}

function StatusToast({ message }: { message: string }) {
  return <div className="status-toast"><Check size={14} /><span>{message}</span></div>;
}

type SavedWorkspace = { activeTab?: string; activePage?: number; pageCount?: number; activeTemplate?: TemplateId; strokes?: Stroke[]; shapes?: ShapeMark[]; pages?: Record<string, PageData>; textMarks?: TextMark[]; importedAsset?: ImportedAsset | null; isBookmarked?: boolean; penColor?: string; penThickness?: number; highlighterColor?: string; highlighterThickness?: number; zoom?: number };
const loadWorkspace = (): SavedWorkspace => {
  try { return JSON.parse(localStorage.getItem("perfect-note-workspace-v1") || "{}"); }
  catch { return {}; }
};


function distanceToSegment(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return Math.hypot(point.x - start.x, point.y - start.y);
  const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
}

function strokeTouchesEraser(stroke: Stroke, eraserPath: Point[], radius: number) {
  if (!stroke.points.length || !eraserPath.length) return false;
  if (eraserPath.length === 1) return stroke.points.some((point) => Math.hypot(point.x - eraserPath[0].x, point.y - eraserPath[0].y) <= radius + stroke.width / 2);
  for (let i = 1; i < eraserPath.length; i += 1) {
    if (stroke.points.some((point) => distanceToSegment(point, eraserPath[i - 1], eraserPath[i]) <= radius + stroke.width / 2)) return true;
  }
  return false;
}

export default function Home() {
  const saved = useRef<SavedWorkspace>(loadWorkspace());
  const [activeTab, setActiveTab] = useState(saved.current.activeTab ?? "My notes");
  const [activePage, setActivePage] = useState(saved.current.activePage ?? 2);
  const [pageCount, setPageCount] = useState(saved.current.pageCount ?? 12);
  const [pageStore, setPageStore] = useState<Record<string, PageData>>(saved.current.pages ?? {});
  const [activeTool, setActiveTool] = useState<ToolId>("pen");
  const [panel, setPanel] = useState<PanelId>("pen");
  const [penType, setPenType] = useState<PenType>("Fountain Pen");
  const [penThickness, setPenThickness] = useState(saved.current.penThickness ?? 1.5);
  const [pressure, setPressure] = useState(50);
  const [stabilization, setStabilization] = useState(10);
  const [fingerSmoothing, setFingerSmoothing] = useState(72);
  const [palmRejection, setPalmRejection] = useState<PalmRejectionMode>("Strict");
  const [penColor, setPenColor] = useState(saved.current.penColor ?? "#62d6ff");
  const [highlighterThickness, setHighlighterThickness] = useState(saved.current.highlighterThickness ?? 5);
  const [highlighterColor, setHighlighterColor] = useState(saved.current.highlighterColor ?? "#f3c86a");
  const [straightLine, setStraightLine] = useState(true);
  const [orthogonal, setOrthogonal] = useState(true);
  const [eraserMode, setEraserMode] = useState<EraserMode>("Stroke Eraser");
  const [laserMode, setLaserMode] = useState<"Line" | "Dot">("Line");
  const [laserThickness, setLaserThickness] = useState(0.4);
  const [laserDuration, setLaserDuration] = useState(2);
  const [laserColor, setLaserColor] = useState("#ff665d");
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>(saved.current.activeTemplate ?? "ruled");
  const [showPages, setShowPages] = useState(true);
  const [showRightRail, setShowRightRail] = useState(true);
  const [statusMessage, setStatusMessage] = useState("All changes saved");
  const [strokes, setStrokes] = useState<Stroke[]>(saved.current.strokes ?? []);
  const [redoStrokes, setRedoStrokes] = useState<Stroke[]>([]);
  const [shapes, setShapes] = useState<ShapeMark[]>(saved.current.shapes ?? []);
  const [textMarks, setTextMarks] = useState<TextMark[]>(saved.current.textMarks ?? []);
  const [currentStroke, setCurrentStroke] = useState<Point[] | null>(null);
  const [currentShape, setCurrentShape] = useState<{ start: Point; end: Point } | null>(null);
  const [selectedShape, setSelectedShape] = useState("Rectangle");
  const [importedAsset, setImportedAsset] = useState<ImportedAsset | null>(saved.current.importedAsset ?? null);
  const [canvasPan, setCanvasPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(saved.current.zoom ?? 100);
  const [isBookmarked, setIsBookmarked] = useState(saved.current.isBookmarked ?? true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pictureInputRef = useRef<HTMLInputElement>(null);
  const touchPositionsRef = useRef(new Map<number, Point>());
  const fingerStrokeRef = useRef(false);
  const stylusActiveRef = useRef(false);
  const spacePressedRef = useRef(false);

  useEffect(() => {
    const key = `${activeTab}:${activePage}`;
    const snapshot: SavedWorkspace = { activeTab, activePage, pageCount, activeTemplate, strokes, shapes, textMarks, pages: { ...pageStore, [key]: { strokes, shapes, textMarks, template: activeTemplate } }, importedAsset, isBookmarked, penColor, penThickness, highlighterColor, highlighterThickness, zoom };
    try { localStorage.setItem("perfect-note-workspace-v1", JSON.stringify(snapshot)); setStatusMessage("Saved on this device"); }
    catch { setStatusMessage("Storage is full — export a backup"); }
  }, [activeTab, activePage, pageCount, activeTemplate, strokes, shapes, textMarks, pageStore, importedAsset, isBookmarked, penColor, penThickness, highlighterColor, highlighterThickness, zoom]);

  const exportBackup = () => {
    const key = `${activeTab}:${activePage}`;
    const snapshot = { version: 2, exportedAt: new Date().toISOString(), activeTab, activePage, pageCount, activeTemplate, strokes, shapes, textMarks, pages: { ...pageStore, [key]: { strokes, shapes, textMarks, template: activeTemplate } }, importedAsset, isBookmarked, penColor, penThickness, highlighterColor, highlighterThickness, zoom };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `perfect-note-backup-${new Date().toISOString().slice(0,10)}.json`; anchor.click(); URL.revokeObjectURL(url);
    setStatusMessage("Backup downloaded");
  };

  const restoreBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || "{}")) as SavedWorkspace;
        if (!Array.isArray(data.strokes) || !Array.isArray(data.shapes) || typeof data.activeTab !== "string") throw new Error("Invalid backup");
        setActiveTab(data.activeTab);
        setActivePage(Math.max(1, data.activePage ?? 1));
        setPageCount(Math.max(1, data.pageCount ?? 12));
        setActiveTemplate(data.activeTemplate ?? "ruled");
        setStrokes(data.strokes);
        setShapes(data.shapes);
        setTextMarks(data.textMarks ?? []);
        setPageStore(data.pages ?? {});
        setImportedAsset(data.importedAsset ?? null);
        setIsBookmarked(data.isBookmarked ?? false);
        if (data.penColor) setPenColor(data.penColor);
        if (data.penThickness) setPenThickness(data.penThickness);
        if (data.highlighterColor) setHighlighterColor(data.highlighterColor);
        if (data.highlighterThickness) setHighlighterThickness(data.highlighterThickness);
        if (data.zoom) setZoom(data.zoom);
        setStatusMessage("Backup restored successfully");
      } catch { setStatusMessage("This backup file is invalid"); }
    };
    reader.readAsText(file);
  };

  const switchPage = (tab: string, page: number) => {
    const currentKey = `${activeTab}:${activePage}`;
    setPageStore((items) => ({ ...items, [currentKey]: { strokes, shapes, textMarks, template: activeTemplate } }));
    const next = pageStore[`${tab}:${page}`];
    setActiveTab(tab);
    setActivePage(page);
    setStrokes(next?.strokes ?? []);
    setShapes(next?.shapes ?? []);
    setTextMarks(next?.textMarks ?? []);
    setActiveTemplate(next?.template ?? "ruled");
    setRedoStrokes([]);
    setStatusMessage(`Page ${page} opened`);
  };

  const activeColor = activeTool === "highlighter" ? highlighterColor : activeTool === "laser" ? laserColor : penColor;
  const activeWidth = activeTool === "highlighter" ? highlighterThickness : activeTool === "laser" ? laserThickness * 3 : penThickness * 2;

  const activeToolLabel = useMemo(() => {
    if (activeTool === "pen") return penType;
    if (activeTool === "highlighter") return "Highlighter";
    if (activeTool === "eraser") return eraserMode;
    if (activeTool === "laser") return "Laser pointer";
    return toolGroups.find((tool) => tool.id === activeTool)?.label ?? "Select";
  }, [activeTool, eraserMode, penType]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") spacePressedRef.current = true;
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") spacePressedRef.current = false;
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!panel) return;
    const handleOutsideTap = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".tool-panel") || target.closest(".tool-button")) return;
      setPanel(null);
    };
    document.addEventListener("pointerdown", handleOutsideTap);
    return () => document.removeEventListener("pointerdown", handleOutsideTap);
  }, [panel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const paper = paperRef.current;
    if (!canvas || !paper) return;
    const resize = () => {
      const rect = paper.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      drawCanvas();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(paper);
    return () => observer.disconnect();
  }, [strokes, shapes, textMarks, currentStroke, currentShape, activeTool, activeColor, activeWidth, laserMode]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const paper = paperRef.current;
    if (!canvas || !paper) return;
    const rect = paper.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.save();
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    const paintStroke = (stroke: Stroke, points = stroke.points) => {
      if (stroke.mode === "laser" && stroke.laserMode === "Dot") {
        const point = points[points.length - 1];
        if (!point) return;
        context.save();
        context.globalAlpha = stroke.opacity;
        context.fillStyle = stroke.color;
        context.shadowColor = stroke.color;
        context.shadowBlur = 18;
        context.beginPath();
        context.arc(point.x, point.y, Math.max(5, stroke.width * 1.7), 0, Math.PI * 2);
        context.fill();
        context.restore();
        return;
      }
      if (points.length < 2) return;
      context.save();
      context.globalCompositeOperation = stroke.mode === "ink" ? "source-over" : stroke.mode === "highlight" ? "multiply" : "source-over";
      context.globalAlpha = stroke.opacity;
      context.strokeStyle = stroke.color;
      context.lineWidth = stroke.width;
      context.lineCap = "round";
      context.lineJoin = "round";
      if (stroke.mode === "laser") {
        context.shadowColor = stroke.color;
        context.shadowBlur = 14;
      }
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      if (points.length === 2) {
        context.lineTo(points[1].x, points[1].y);
      } else {
        for (let index = 1; index < points.length - 1; index += 1) {
          const point = points[index];
          const next = points[index + 1];
          const midpoint = { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 };
          context.quadraticCurveTo(point.x, point.y, midpoint.x, midpoint.y);
        }
        const last = points[points.length - 1];
        const previous = points[points.length - 2];
        context.quadraticCurveTo(previous.x, previous.y, last.x, last.y);
      }
      context.stroke();
      context.restore();
    };
    strokes.forEach((stroke) => paintStroke(stroke));
    const paintShape = (shape: ShapeMark) => {
      const left = Math.min(shape.start.x, shape.end.x);
      const top = Math.min(shape.start.y, shape.end.y);
      const width = Math.abs(shape.end.x - shape.start.x);
      const height = Math.abs(shape.end.y - shape.start.y);
      context.save();
      context.strokeStyle = shape.color;
      context.lineWidth = shape.width;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.setLineDash(shape.shape === "Selection" ? [7, 5] : []);
      context.beginPath();
      if (shape.shape === "Circle") {
        context.ellipse(left + width / 2, top + height / 2, Math.max(2, width / 2), Math.max(2, height / 2), 0, 0, Math.PI * 2);
      } else if (shape.shape === "Triangle") {
        context.moveTo(left + width / 2, top);
        context.lineTo(left + width, top + height);
        context.lineTo(left, top + height);
        context.closePath();
      } else if (shape.shape === "Line" || shape.shape === "Arrow") {
        context.moveTo(shape.start.x, shape.start.y);
        context.lineTo(shape.end.x, shape.end.y);
        if (shape.shape === "Arrow") {
          const angle = Math.atan2(shape.end.y - shape.start.y, shape.end.x - shape.start.x);
          const head = 11;
          context.moveTo(shape.end.x, shape.end.y);
          context.lineTo(shape.end.x - head * Math.cos(angle - Math.PI / 6), shape.end.y - head * Math.sin(angle - Math.PI / 6));
          context.moveTo(shape.end.x, shape.end.y);
          context.lineTo(shape.end.x - head * Math.cos(angle + Math.PI / 6), shape.end.y - head * Math.sin(angle + Math.PI / 6));
        }
      } else {
        context.rect(left, top, width, height);
      }
      context.stroke();
      context.restore();
    };
    shapes.forEach(paintShape);
    textMarks.forEach((mark) => {
      context.save();
      context.fillStyle = mark.color;
      context.font = `500 ${mark.size}px Inter, system-ui, sans-serif`;
      context.textBaseline = "top";
      context.fillText(mark.text, mark.x, mark.y, Math.max(40, rect.width - mark.x - 20));
      context.restore();
    });
    if (currentStroke) {
      paintStroke({ points: currentStroke, color: activeColor, width: activeWidth, opacity: activeTool === "highlighter" ? 0.34 : 0.94, mode: activeTool === "highlighter" ? "highlight" : activeTool === "laser" ? "laser" : "ink", laserMode }, currentStroke);
    }
    if (currentShape) {
      paintShape({ shape: selectedShape, start: currentShape.start, end: currentShape.end, color: penColor, width: Math.max(1, penThickness * 1.3) });
    }
    context.restore();
  };

  const openTool = (tool: ToolId, requestedPanel?: PanelId) => {
    setActiveTool(tool);
    if (requestedPanel) setPanel((current) => current === requestedPanel ? null : requestedPanel);
    else setPanel(null);
    const toolName = toolGroups.find((item) => item.id === tool)?.label ?? tool;
    if (tool === "picture") pictureInputRef.current?.click();
    if (tool === "overview") setPanel("overview");
    setStatusMessage(`${toolName} active`);
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>, type: "file" | "picture") => {
    const file = event.target.files?.[0];
    if (file && type === "picture") {
      const reader = new FileReader();
      reader.onload = () => {
        setImportedAsset({ kind: "picture", name: file.name, src: typeof reader.result === "string" ? reader.result : undefined });
        setStatusMessage(`Picture inserted: ${file.name}`);
      };
      reader.readAsDataURL(file);
    } else if (file && (file.name.toLowerCase().endsWith(".json") || file.type === "application/json")) {
      restoreBackup(file);
    } else if (file) {
      setImportedAsset({ kind: "file", name: file.name });
      setStatusMessage(`File attached: ${file.name}`);
    }
    event.target.value = "";
  };

  const pointFromEvent = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const normalizeStrokePoints = (points: Point[]) => {
    if (activeTool !== "highlighter" || !straightLine || points.length < 2) return points;
    const start = points[0];
    const end = points[points.length - 1];
    if (!orthogonal) return [start, end];
    return Math.abs(end.x - start.x) >= Math.abs(end.y - start.y)
      ? [start, { x: end.x, y: start.y }]
      : [start, { x: start.x, y: end.y }];
  };

  const shouldRejectPalm = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (palmRejection === "Off" || event.pointerType !== "touch") return false;
    if (stylusActiveRef.current || event.isPrimary === false) return true;
    const contactSize = Math.max(event.width || 0, event.height || 0);
    const palmThreshold = palmRejection === "Strict" ? 24 : 42;
    return contactSize > palmThreshold;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const point = pointFromEvent(event);
    if (event.pointerType === "pen") stylusActiveRef.current = true;
    if (shouldRejectPalm(event)) {
      setCurrentStroke(null);
      setCurrentShape(null);
      setStatusMessage("Palm contact rejected");
      return;
    }
    if (event.pointerType === "touch") {
      touchPositionsRef.current.set(event.pointerId, point);
      if (touchPositionsRef.current.size > 1) {
        setCurrentStroke(null);
        setCurrentShape(null);
        fingerStrokeRef.current = false;
        setStatusMessage("Two-finger pan active");
        return;
      }
      fingerStrokeRef.current = activeTool === "pen";
    }
    if (spacePressedRef.current) {
      touchPositionsRef.current.set(event.pointerId, point);
      return;
    }
    if (!["pen", "highlighter", "eraser", "laser", "shape", "text"].includes(activeTool)) return;
    if (activeTool === "text") {
      const value = window.prompt("Type your note");
      if (value?.trim()) {
        setTextMarks((items) => [...items, { text: value.trim(), x: point.x, y: point.y, color: penColor, size: Math.max(14, penThickness * 12) }]);
        setStatusMessage("Text added to page");
      }
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    if (activeTool === "shape") {
      setCurrentShape({ start: point, end: point });
    } else {
      setCurrentStroke([point]);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = pointFromEvent(event);
    if (event.pointerType === "touch" || spacePressedRef.current) {
      const previous = touchPositionsRef.current.get(event.pointerId);
      if (previous && touchPositionsRef.current.size > 1 || previous && spacePressedRef.current) {
        setCanvasPan((position) => ({ x: position.x + point.x - previous.x, y: position.y + point.y - previous.y }));
      }
      touchPositionsRef.current.set(event.pointerId, point);
      if (touchPositionsRef.current.size > 1 || spacePressedRef.current) return;
    }
    if (currentShape) {
      setCurrentShape({ start: currentShape.start, end: point });
      return;
    }
    if (!currentStroke) return;
    setCurrentStroke((points) => {
      if (!points) return points;
      const last = points[points.length - 1];
      const smoothing = fingerStrokeRef.current ? Math.min(0.86, Math.max(0.18, fingerSmoothing / 100)) : 0;
      const nextPoint = smoothing > 0
        ? { x: last.x + (point.x - last.x) * (1 - smoothing), y: last.y + (point.y - last.y) * (1 - smoothing) }
        : point;
      return [...points, nextPoint];
    });
  };

  const handlePointerUp = (event?: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event?.pointerType === "pen") stylusActiveRef.current = false;
    if (event?.pointerType === "touch" || spacePressedRef.current) {
      if (event) touchPositionsRef.current.delete(event.pointerId);
      if (!currentStroke && !currentShape) return;
    }
    if (currentShape) {
      setShapes((items) => [...items, { shape: selectedShape, start: currentShape.start, end: currentShape.end, color: penColor, width: Math.max(1, penThickness * 1.3) }]);
      setCurrentShape(null);
      fingerStrokeRef.current = false;
      setStatusMessage(`${selectedShape} added`);
      return;
    }
    if (!currentStroke) return;
    const normalizedPoints = normalizeStrokePoints(currentStroke);
    if (activeTool === "eraser") {
      const radius = eraserMode === "Pixel Eraser" ? 11 : eraserMode === "Selection Eraser" ? 24 : 15;
      setShapes((items) => items.filter((shape) => {
        const left = Math.min(shape.start.x, shape.end.x) - radius;
        const right = Math.max(shape.start.x, shape.end.x) + radius;
        const top = Math.min(shape.start.y, shape.end.y) - radius;
        const bottom = Math.max(shape.start.y, shape.end.y) + radius;
        return !normalizedPoints.some((point) => point.x >= left && point.x <= right && point.y >= top && point.y <= bottom);
      }));
      if (eraserMode === "Pixel Eraser") {
        setStrokes((items) => items.flatMap((item) => {
          if (item.mode === "laser" || item.points.length < 2) return strokeTouchesEraser(item, normalizedPoints, radius) ? [] : [item];
          const segments: Point[][] = [];
          let segment: Point[] = [];
          item.points.forEach((point) => {
            const erased = normalizedPoints.length === 1
              ? Math.hypot(point.x - normalizedPoints[0].x, point.y - normalizedPoints[0].y) <= radius + item.width / 2
              : normalizedPoints.slice(1).some((end, index) => distanceToSegment(point, normalizedPoints[index], end) <= radius + item.width / 2);
            if (erased) { if (segment.length > 1) segments.push(segment); segment = []; }
            else segment.push(point);
          });
          if (segment.length > 1) segments.push(segment);
          return segments.map((points) => ({ ...item, points }));
        }));
      } else {
        setStrokes((items) => items.filter((item) => !strokeTouchesEraser(item, normalizedPoints, radius)));
      }
    } else {
      const nibScale: Record<PenType, number> = { "Fountain Pen": 1, "Calligraphy Pen": 1.35, "Soft Point Pen": 1.15, "Ballpoint Pen": 0.72, "Pencil": 0.82 };
      const nibOpacity: Record<PenType, number> = { "Fountain Pen": 0.94, "Calligraphy Pen": 0.9, "Soft Point Pen": 0.62, "Ballpoint Pen": 0.88, "Pencil": 0.58 };
      const pressureFactor = event?.pointerType === "pen" && event.pressure > 0 ? 0.65 + event.pressure * (pressure / 100) : 1;
      const newStroke: Stroke = { points: normalizedPoints, color: activeColor, width: activeTool === "pen" ? activeWidth * nibScale[penType] * pressureFactor : activeWidth, opacity: activeTool === "highlighter" ? 0.32 : activeTool === "pen" ? nibOpacity[penType] : 0.94, mode: activeTool === "highlighter" ? "highlight" : activeTool === "laser" ? "laser" : "ink", laserMode };
      setStrokes((items) => [...items, newStroke]);
      setRedoStrokes([]);
      if (activeTool === "laser") {
        window.setTimeout(() => setStrokes((items) => items.filter((item) => item !== newStroke)), laserDuration * 1000);
      }
    }
    setCurrentStroke(null);
    fingerStrokeRef.current = false;
    setStatusMessage(activeTool === "laser" ? `Laser visible for ${laserDuration}s` : "Stroke saved");
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    const lastStroke = strokes[strokes.length - 1];
    setStrokes((items) => items.slice(0, -1));
    setRedoStrokes((items) => [...items, lastStroke]);
    setStatusMessage("Last stroke undone");
  };

  const handleRedo = () => {
    if (redoStrokes.length === 0) return;
    const lastStroke = redoStrokes[redoStrokes.length - 1];
    setRedoStrokes((items) => items.slice(0, -1));
    setStrokes((items) => [...items, lastStroke]);
    setStatusMessage("Stroke restored");
  };

  const selectTemplate = (template: TemplateId) => {
    setActiveTemplate(template);
    setPanel(null);
    setStatusMessage(`${templates.find((item) => item.id === template)?.name} page applied`);
  };

  const handleShape = (shape: string) => {
    setPanel(null);
    setSelectedShape(shape);
    setStatusMessage(`${shape} shape ready to draw`);
    setActiveTool("shape");
  };

  const paperClass = `paper paper-${activeTemplate}`;

  return (
    <div className="pn-app">
      <input ref={fileInputRef} className="visually-hidden" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.json" onChange={(event) => handleFileChange(event, "file")} />
      <input ref={pictureInputRef} className="visually-hidden" type="file" accept="image/*" onChange={(event) => handleFileChange(event, "picture")} />
      <header className="app-header">
        <div className="brand-lockup"><div className="brand-mark"><StickyNote size={18} fill="currentColor" /></div><div><strong>perfect note</strong><span>study space</span></div></div>
        <div className="header-divider" />
        <IconButton label="Back to notebooks"><ArrowLeft size={17} /></IconButton>
        <div className="document-tabs" role="tablist" aria-label="Open notebooks">
          {tabs.map((tab) => <button type="button" key={tab.name} className={`document-tab ${activeTab === tab.name ? "is-active" : ""}`} onClick={() => switchPage(tab.name, activePage)}><span className="tab-dot" style={{ background: tab.color }} />{tab.name}{tab.locked ? <LockKeyhole size={11} /> : null}{activeTab === tab.name ? <X size={13} className="tab-close" /> : null}</button>)}
        </div>
        <button type="button" className="add-tab" aria-label="New notebook" title="New notebook" onClick={() => { const name = `Notebook ${Date.now().toString().slice(-4)}`; switchPage(name, 1); setPageCount(12); setStrokes([]); setShapes([]); setTextMarks([]); setStatusMessage("New notebook created"); }}><Plus size={15} /></button>
        <div className="header-spacer" />
        <button type="button" className="save-state"><span className="save-dot" />Saved just now</button>
        <IconButton label="Search"><Search size={17} /></IconButton>
        <div className="avatar">VK</div>
        <IconButton label="Restore backup" onClick={handleImport}><FolderOpen size={17} /></IconButton>
        <IconButton label="Download backup" onClick={exportBackup}><Download size={17} /></IconButton>
      </header>

      <div className="app-body">
        {showPages ? <aside className="page-rail">
          <div className="rail-top"><IconButton label="Close page thumbnails" onClick={() => setShowPages(false)}><PanelLeftClose size={17} /></IconButton><span>Pages</span><button type="button" className="rail-add" aria-label="Add page" onClick={() => { const nextPage = pageCount + 1; setPageCount(nextPage); switchPage(activeTab, nextPage); setStrokes([]); setShapes([]); setTextMarks([]); setStatusMessage("New page created"); }}><Plus size={15} /></button></div>
          <div className="page-thumbnails">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => <button type="button" key={page} className={`page-thumb ${activePage === page ? "is-active" : ""}`} onClick={() => switchPage(activeTab, page)}><span className="thumb-paper"><i className="thumb-line thumb-title" /><i className="thumb-line" /><i className="thumb-line short" /><i className="thumb-blob" /><i className="thumb-line" /></span><span className="thumb-meta"><strong>{String(page).padStart(2, "0")}</strong><small>{pageLabels[page - 1] ?? `Page ${page}`}</small></span></button>)}
          </div>
          <div className="rail-footer"><button type="button" onClick={() => setPanel("templates")}><LayoutTemplate size={15} /><span>Templates</span></button><button type="button" onClick={handleImport}><Import size={15} /><span>Import</span></button></div>
        </aside> : <button type="button" className="show-rail" onClick={() => setShowPages(true)} aria-label="Show pages"><PanelRight size={16} /></button>}

        <main className="editor-main">
          <div className="toolbar-wrap">
            <div className="toolbar">
              <div className="toolbar-cluster"><IconButton label="Undo" disabled={strokes.length === 0} onClick={handleUndo}><Undo2 size={17} /></IconButton><IconButton label="Redo" disabled={redoStrokes.length === 0} onClick={handleRedo}><Redo2 size={17} /></IconButton></div>
              <span className="toolbar-divider" />
              <div className="toolbar-cluster tool-cluster">
                {toolGroups.map((tool) => { const ToolIcon = tool.icon; return <button type="button" key={tool.id} className={`tool-button ${activeTool === tool.id ? "is-active" : ""}`} onClick={() => openTool(tool.id, tool.panel)} title={tool.label} aria-label={tool.label}><ToolIcon size={17} /><span>{tool.id === "highlighter" ? "Highlight" : tool.label}</span></button>; })}
              </div>
              <span className="toolbar-divider" />
              <div className="toolbar-colors"><ColorSwatches value={activeColor} onChange={(color) => { if (activeTool === "highlighter") setHighlighterColor(color); else if (activeTool === "laser") setLaserColor(color); else setPenColor(color); }} compact /></div>
              <span className="toolbar-divider" />
              <IconButton label="Layers" active={panel === "overview"} onClick={() => setPanel(panel === "overview" ? null : "overview")}><Layers3 size={17} /></IconButton>
              <IconButton label="Page overview" active={panel === "overview"} onClick={() => { setPanel(panel === "overview" ? null : "overview"); setActiveTool("overview"); }}><NotebookTabs size={17} /></IconButton>
              <IconButton label="Settings" active={panel === "settings"} onClick={() => setPanel(panel === "settings" ? null : "settings")}><Settings2 size={17} /></IconButton>
              <div className="toolbar-spacer" />
              <button type="button" className="tool-status"><span className="status-tool-dot" style={{ background: activeColor }} />{activeToolLabel}<ChevronDown size={14} /></button>
              <IconButton label="Toggle right rail" active={showRightRail} onClick={() => setShowRightRail((value) => !value)}><PanelRightClose size={17} /></IconButton>
              <IconButton label="More tools"><MoreHorizontal size={18} /></IconButton>
            </div>
            <div className="context-strip"><div className="context-left"><span className="context-kicker">{activeTab}</span><span className="context-slash">/</span><span>Page {String(activePage).padStart(2, "0")}</span><span className="context-pill"><span className="live-dot" />Live canvas</span></div><div className="context-right"><button type="button" onClick={() => setIsBookmarked((value) => !value)} className={isBookmarked ? "is-bookmarked" : ""}><Bookmark size={14} fill={isBookmarked ? "currentColor" : "none"} />Bookmark</button><span className="context-divider" /><button type="button" onClick={() => window.print()}><Download size={14} />Export PDF</button><button type="button" onClick={() => setStatusMessage("Presentation mode ready")}><Presentation size={14} />Present</button></div></div>
          </div>

          <div className="canvas-area">
            <div className="canvas-toolbar-float"><IconButton label="Zoom out" onClick={() => setZoom((value) => Math.max(70, value - 10))}><Minus size={15} /></IconButton><span>{zoom}%</span><IconButton label="Zoom in" onClick={() => setZoom((value) => Math.min(130, value + 10))}><Plus size={15} /></IconButton><span className="float-divider" /><IconButton label="Fit to page" onClick={() => setZoom(100)}><MoveDiagonal2 size={15} /></IconButton></div>
            <div className="canvas-status"><Cloud size={14} /><span>{statusMessage}</span></div>
            <div className="paper-stage" style={{ transform: `translate(${canvasPan.x}px, ${canvasPan.y}px) scale(${zoom / 100})` }}>
              <div ref={paperRef} className={paperClass}>
                <div className="paper-corner">{activeTemplate === "cornell" ? "CORNELL NOTES" : activeTemplate === "planner" ? "WEEKLY PLAN" : "PERFECT NOTE / 02"}</div>
                <div className="paper-topline"><span>{new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date()).toUpperCase()}</span><span className="paper-top-icons"><Tag size={13} /> NOTES <span className="paper-number">{String(activePage).padStart(2, "0")}</span></span></div>
                <div className="paper-body">
                  {activeTemplate === "blank" ? <div className="template-empty-state"><span className="empty-state-mark"><Plus size={20} /></span><h2>Start anywhere</h2><p>Choose a pen, add a shape or import something to make this page yours.</p></div> : activeTemplate === "planner" ? <div className="planner-layout"><div className="planner-title"><span>WEEK OF</span><strong>03—09 DEC</strong><small>2026</small></div><div className="planner-days">{["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => <div key={day}><strong>{day}</strong><span /><span /><span /></div>)}</div><div className="planner-focus"><strong>THIS WEEK'S FOCUS</strong><span>One small step is still a step forward.</span></div></div> : activeTemplate === "music" ? <div className="music-layout"><div className="music-title"><span>COMPOSITION</span><strong>New sketch</strong><small>Key: C &nbsp; • &nbsp; 4/4</small></div><div className="music-staves">{[0, 1, 2].map((staff) => <div className="music-staff" key={staff}><span className="music-clef">𝄞</span><i /><i /><i /><i /><i /></div>)}</div><div className="music-note">Notes, rhythm, ideas...</div></div> : <>
                  <div className="paper-kicker"><span className="kicker-line" />A CLEAR PLACE TO THINK</div>
                  <h1>Your next idea</h1>
                  <p className="paper-subtitle">Write freely. Find everything.</p>
                  <div className="paper-rule" />
                  <div className="paper-columns">
                    <div className="paper-copy"><p className="copy-lead">A good note gives your thoughts somewhere to land.</p><p>Capture the idea before it disappears. Add a sketch, mark the important line, then return to it whenever you need a little more clarity.</p><div className="paper-note"><span className="note-dot" /><span><strong>Try this</strong><br />Start with one honest sentence</span></div></div>
                    <div className="paper-diagram"><div className="cell-diagram idea-diagram"><div className="cell-core"><span>IDEA</span></div><i className="organelle organelle-a" /><i className="organelle organelle-b" /><i className="organelle organelle-c" /><i className="organelle organelle-d" /></div><span className="diagram-caption">Fig. 01 / thought map</span></div>
                  </div>
                  {importedAsset ? <div className={`paper-attachment ${importedAsset.kind === "picture" ? "is-picture" : "is-file"}`}>{importedAsset.kind === "picture" && importedAsset.src ? <img src={importedAsset.src} alt={importedAsset.name} /> : <FileImage size={20} />}<span><strong>{importedAsset.kind === "picture" ? "Picture inserted" : "File attached"}</strong><small>{importedAsset.name}</small></span><button type="button" onClick={() => setImportedAsset(null)} aria-label="Remove imported asset"><X size={14} /></button></div> : null}
                  <div className="paper-highlight paper-highlight-one" /><div className="paper-highlight paper-highlight-two" />
                  <div className="paper-bottom-note"><span className="bottom-mark">01</span><span>Read • observe • connect</span><span className="bottom-line" /></div>
                  </>}
                </div>
                <canvas ref={canvasRef} className={`drawing-canvas ${["pen", "highlighter", "eraser", "laser", "shape", "text"].includes(activeTool) ? "is-drawing" : ""}`} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} />
                <div className="paper-footer"><span>perfect note</span><span>write freely / find everything</span><span>{activePage} / {pageCount}</span></div>
              </div>
            </div>
            <div className="shortcut-dock"><div className="shortcut-item"><span className="gesture-icon gesture-one">1</span><span><strong>Write</strong><small>one finger</small></span></div><span className="shortcut-separator" /><div className="shortcut-item"><span className="gesture-icon gesture-two">2</span><span><strong>Scroll</strong><small>two fingers</small></span></div><span className="shortcut-separator" /><div className="shortcut-item"><Hand size={15} /><span><strong>Pan canvas</strong><small>hold space</small></span></div></div>
          </div>

          {panel === "pen" ? <PenPanel penType={penType} setPenType={(value) => { setPenType(value); setStatusMessage(`${value} selected`); }} thickness={penThickness} setThickness={setPenThickness} pressure={pressure} setPressure={setPressure} stabilization={stabilization} setStabilization={setStabilization} fingerSmoothing={fingerSmoothing} setFingerSmoothing={setFingerSmoothing} color={penColor} setColor={setPenColor} onClose={() => setPanel(null)} /> : null}
          {panel === "highlighter" ? <HighlighterPanel thickness={highlighterThickness} setThickness={setHighlighterThickness} color={highlighterColor} setColor={setHighlighterColor} straightLine={straightLine} setStraightLine={setStraightLine} orthogonal={orthogonal} setOrthogonal={setOrthogonal} onClose={() => setPanel(null)} /> : null}
          {panel === "eraser" ? <EraserPanel mode={eraserMode} setMode={(value) => { setEraserMode(value); setStatusMessage(`${value} selected`); }} onClose={() => setPanel(null)} /> : null}
          {panel === "laser" ? <LaserPanel mode={laserMode} setMode={setLaserMode} thickness={laserThickness} setThickness={setLaserThickness} duration={laserDuration} setDuration={setLaserDuration} color={laserColor} setColor={setLaserColor} onClose={() => setPanel(null)} /> : null}
          {panel === "shape" ? <ShapePanel onSelect={handleShape} onClose={() => setPanel(null)} /> : null}
          {panel === "templates" ? <TemplatePanel activeTemplate={activeTemplate} onSelect={selectTemplate} onClose={() => setPanel(null)} /> : null}
          {panel === "overview" ? <OverviewPanel activePage={activePage} pageCount={pageCount} onPageChange={(page) => switchPage(activeTab, page)} onClose={() => setPanel(null)} /> : null}
          {panel === "settings" ? <section className="tool-panel panel-settings"><PanelHeader eyebrow="Workspace" title="Editor settings" onClose={() => setPanel(null)} /><div className="settings-list"><div><span>Apple Pencil hover preview</span><Toggle value={true} onChange={() => setStatusMessage("Hover preview toggled")} /></div><div><span>Keep page centred</span><Toggle value={true} onChange={() => setStatusMessage("Page centring toggled")} /></div><div><span>Show gesture guide</span><Toggle value={true} onChange={() => setStatusMessage("Gesture guide toggled")} /></div></div><div className="palm-setting"><div className="palm-setting-heading"><span><strong>Palm rejection</strong><small>Finger-first protection against accidental marks</small></span><span className="palm-active-badge">{palmRejection}</span></div><div className="palm-options">{(["Off", "Standard", "Strict"] as PalmRejectionMode[]).map((mode) => <button type="button" key={mode} className={palmRejection === mode ? "is-selected" : ""} onClick={() => { setPalmRejection(mode); setStatusMessage(`Palm rejection: ${mode}`); }}>{mode}</button>)}</div><p className="palm-help">{palmRejection === "Strict" ? "Rejects wide palm contacts, secondary touches and any touch while a stylus is down." : palmRejection === "Standard" ? "Rejects secondary and wide palm touches while keeping a normal single-finger stroke." : "All touch contacts can draw on the canvas."}</p></div><button type="button" className="panel-action" onClick={() => setPanel(null)}>Done <Check size={15} /></button></section> : null}
        </main>

        {showRightRail ? <aside className="right-rail"><div className="right-rail-header"><span>Inspector</span><button type="button" onClick={() => setShowRightRail(false)}><X size={14} /></button></div><div className="inspector-card"><div className="inspector-card-top"><span className="mini-label">CURRENT TOOL</span><span className="ready-badge"><span className="live-dot" />READY</span></div><div className="current-tool"><span className="current-tool-icon" style={{ color: activeColor }}>{activeTool === "pen" ? <PenLine size={20} /> : activeTool === "highlighter" ? <Highlighter size={20} /> : activeTool === "eraser" ? <Eraser size={20} /> : activeTool === "laser" ? <WandSparkles size={20} /> : <MousePointer2 size={20} />}</span><span><strong>{activeToolLabel}</strong><small>{activeTool === "pen" ? `${penThickness}mm · ${penColor}` : activeTool === "highlighter" ? `${highlighterThickness}mm · straight line` : activeTool === "laser" ? `${laserMode} · ${laserDuration}s` : "Tap the ribbon to adjust"}</small></span></div><button type="button" className="edit-tool" onClick={() => { const selected = toolGroups.find((tool) => tool.id === activeTool); if (selected?.panel) setPanel(selected.panel); }}>Edit tool <SlidersHorizontal size={14} /></button></div><div className="inspector-card page-card"><div className="mini-label">PAGE DETAILS</div><div className="page-detail-row"><span className="page-detail-icon"><FileText size={16} /></span><span><strong>{activeTab}</strong><small>Page {String(activePage).padStart(2, "0")} of {pageCount}</small></span><MoreHorizontal size={15} /></div><div className="page-tags"><span>Notes</span><span>Ideas</span></div></div><div className="quick-actions"><span className="mini-label">QUICK ACTIONS</span><button type="button" onClick={() => setPanel("overview")}><NotebookTabs size={15} />Document overview<ArrowRight size={13} /></button><button type="button" onClick={() => setPanel("templates")}><LayoutTemplate size={15} />Change template<ArrowRight size={13} /></button><button type="button" onClick={handleImport}><UploadCloud size={15} />Import file / restore backup<ArrowRight size={13} /></button></div><div className="rail-brand-note"><div className="rail-brand-icon"><Sparkles size={14} /></div><span><strong>Perfect Note</strong><small>Your ideas, in focus.</small></span></div></aside> : null}
      </div>
    </div>
  );
}
