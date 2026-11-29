"""
Charoensup Wealth Manager - Backend API & Database Models
Stack: Python 3.10+ | FastAPI | SQLAlchemy ORM | Pydantic | SQLite
Role Permissions (4 สิทธิ์): 1. admin, 2. แผนกขาย (sales), 3. แผนกคลัง (warehouse), 4. แผนกบัญชี (accounting)

วิธีติดตั้งและรัน:
1. pip install fastapi uvicorn sqlalchemy pydantic
2. uvicorn backend.main:app --reload --port 8000
3. เปิดดูเอกสาร API (Swagger UI) ได้ที่: http://localhost:8000/docs
"""

from pathlib import Path
from datetime import datetime
from contextlib import asynccontextmanager
from typing import List, Optional, Literal
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import declarative_base, sessionmaker, Session, relationship

# =====================================================================
# 1. DATABASE CONFIGURATION (SQLAlchemy)
# =====================================================================
BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR / 'charoensup_wealth.db'}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Dependency สำหรับจัดการ Database Session ในแต่ละ Request"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =====================================================================
# 2. SQLALCHEMY ORM MODELS (โครงสร้างตารางฐานข้อมูล)
# =====================================================================

class UserModel(Base):
    """ตารางบัญชีผู้ใช้งานและสิทธิ์การเข้าถึง (RBAC 4 สิทธิ์: admin, sales, warehouse, accounting)"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(120), nullable=False)
    role = Column(String(20), nullable=False, default="sales")  # admin, sales, warehouse, accounting
    role_title = Column(String(100), nullable=False)
    badge_color = Column(String(100), default="bg-sky-100 text-sky-700 border-sky-300")
    email = Column(String(120), unique=True, nullable=False)
    phone = Column(String(30), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class CategoryModel(Base):
    """ตารางหมวดหมู่สินค้าเครื่องเขียน"""
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)

    products = relationship("ProductModel", back_populates="category_rel")


class ProductModel(Base):
    """ตารางสินค้า (บังคับหน่วยนับเป็น 'แพ็ค' เท่านั้น)"""
    __tablename__ = "products"

    id = Column(String(20), primary_key=True, index=True)  # เช่น P001, P002
    name = Column(String(200), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    unit = Column(String(20), nullable=False, default="แพ็ค")
    cost = Column(Float, nullable=False, default=0.0)
    price = Column(Float, nullable=False, default=0.0)
    stock = Column(Integer, nullable=False, default=0)
    min_stock = Column(Integer, nullable=False, default=20)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    category_rel = relationship("CategoryModel", back_populates="products")
    stock_logs = relationship("StockLogModel", back_populates="product")


class CustomerModel(Base):
    """ตารางผู้ติดต่อ / ฐานข้อมูลลูกค้า"""
    __tablename__ = "customers"

    id = Column(String(20), primary_key=True, index=True)  # เช่น C001
    name = Column(String(200), nullable=False)
    address = Column(Text, nullable=False)
    tax_id = Column(String(13), nullable=False)
    phone = Column(String(30), nullable=False)
    credit_term = Column(String(50), default="30 วัน")
    vat_type = Column(String(20), default="inclusive")  # inclusive, exclusive, none
    created_at = Column(DateTime, default=datetime.utcnow)

    documents = relationship("DocumentModel", back_populates="customer")


class DocumentModel(Base):
    """ตารางหัวเอกสารการขาย (QT, INV, DO, RC)"""
    __tablename__ = "documents"

    id = Column(String(30), primary_key=True, index=True)  # เช่น DOC-2611-001
    code = Column(String(30), unique=True, index=True, nullable=False)  # เช่น QT-2611-0089
    type = Column(String(10), nullable=False)  # QT, INV, DO, RC
    type_name = Column(String(100), nullable=False)
    date = Column(String(20), nullable=False)
    customer_id = Column(String(20), ForeignKey("customers.id"), nullable=False)

    vat_type = Column(String(20), default="inclusive")  # inclusive, exclusive, none
    subtotal = Column(Float, default=0.0)
    vat_rate = Column(Float, default=7.0)
    vat_amount = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)

    payment_terms = Column(String(150), default="เครดิต 30 วัน")
    status = Column(String(100), default="รออนุมัติ")
    fulfillment_status = Column(String(100), default="รอส่งมอบ")
    fulfillment_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    customer = relationship("CustomerModel", back_populates="documents")
    items = relationship("DocumentItemModel", back_populates="document", cascade="all, delete-orphan")


class DocumentItemModel(Base):
    """ตารางรายการสินค้าภายในเอกสารการขาย"""
    __tablename__ = "document_items"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(String(30), ForeignKey("documents.id"), nullable=False)
    product_id = Column(String(20), ForeignKey("products.id"), nullable=False)
    product_name = Column(String(200), nullable=False)

    qty = Column(Integer, nullable=False, default=1)
    ordered_qty = Column(Integer, nullable=True)
    fulfilled_qty = Column(Integer, nullable=True)
    backorder_qty = Column(Integer, nullable=True)

    price = Column(Float, nullable=False)
    total = Column(Float, nullable=False)

    document = relationship("DocumentModel", back_populates="items")


class StockLogModel(Base):
    """ตารางประวัติการเคลื่อนไหวสต็อก (Stock In, Stock Out, Adjust)"""
    __tablename__ = "stock_logs"

    id = Column(String(20), primary_key=True, index=True)  # เช่น L001
    date = Column(String(30), nullable=False)
    type = Column(String(20), nullable=False)  # Stock In, Stock Out, Adjust
    product_id = Column(String(20), ForeignKey("products.id"), nullable=False)
    product_name = Column(String(200), nullable=False)
    qty = Column(Integer, nullable=False)
    unit = Column(String(20), default="แพ็ค")
    user_name = Column(String(100), nullable=False)
    ref = Column(String(50), nullable=False)
    notes = Column(Text, nullable=True)

    product = relationship("ProductModel", back_populates="stock_logs")


# =====================================================================
# 3. PYDANTIC SCHEMAS (Request & Response Validation)
# =====================================================================

class LoginRequest(BaseModel):
    username: str
    password: str


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=3)
    name: str
    role: Literal["admin", "sales", "warehouse", "accounting"]
    email: str
    phone: Optional[str] = None


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    name: str
    role: str
    role_title: str
    badge_color: str
    email: str
    phone: Optional[str] = None


class CategoryCreate(BaseModel):
    name: str


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class ProductCreate(BaseModel):
    id: Optional[str] = None
    name: str
    category: str
    cost: float = Field(..., ge=0)
    price: float = Field(..., ge=0)
    stock: int = Field(default=0, ge=0)
    min_stock: int = Field(default=20, ge=0)


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    cost: Optional[float] = None
    price: Optional[float] = None
    min_stock: Optional[int] = None


class ProductResponse(BaseModel):
    id: str
    name: str
    category: str
    unit: str
    cost: float
    price: float
    stock: int
    min_stock: int


class CustomerCreate(BaseModel):
    name: str
    address: str
    tax_id: str = Field(..., min_length=13, max_length=13)
    phone: str
    credit_term: str = "30 วัน"
    vat_type: Literal["inclusive", "exclusive", "none"] = "inclusive"


class CustomerResponse(CustomerCreate):
    model_config = ConfigDict(from_attributes=True)

    id: str


class DocumentItemSchema(BaseModel):
    product_id: str
    name: str
    qty: int = Field(..., ge=1)
    ordered_qty: Optional[int] = None
    fulfilled_qty: Optional[int] = None
    backorder_qty: Optional[int] = None
    price: float
    total: float


class DocumentCreate(BaseModel):
    type: Literal["QT", "INV", "DO", "RC"]
    date: str
    customer_id: str
    items: List[DocumentItemSchema]
    vat_type: Literal["inclusive", "exclusive", "none"] = "inclusive"
    payment_terms: str = "เครดิต 30 วัน"


class DocumentResponse(BaseModel):
    id: str
    code: str
    type: str
    type_name: str
    date: str
    customer: CustomerResponse
    items: List[DocumentItemSchema]
    vat_type: str
    subtotal: float
    vat_rate: float
    vat_amount: float
    grand_total: float
    payment_terms: str
    status: str
    fulfillment_status: str
    fulfillment_notes: Optional[str] = None


class StockActionRequest(BaseModel):
    type: Literal["Stock In", "Adjust"]
    product_id: str
    qty: int
    user_name: str
    ref: str
    notes: Optional[str] = ""


class FulfillmentRequest(BaseModel):
    mode: Literal["full", "available", "backorder"]
    delivery_notes: Optional[str] = ""
    user_name: str = "แผนกคลัง (Warehouse)"


class StockLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    date: str
    type: str
    product_id: str
    product_name: str
    qty: int
    unit: str
    user_name: str
    ref: str
    notes: Optional[str] = None


# =====================================================================
# 4. RBAC PERMISSIONS MATRIX (กำหนดสิทธิ์ทั้ง 4 บทบาท)
# =====================================================================

ROLE_METADATA = {
    "admin": {
        "role_title": "1. admin (ผู้ดูแลระบบสูงสุด)",
        "badge_color": "bg-purple-100 text-purple-700 border-purple-300",
    },
    "sales": {
        "role_title": "2. แผนกขาย (Sales)",
        "badge_color": "bg-sky-100 text-sky-700 border-sky-300",
    },
    "warehouse": {
        "role_title": "3. แผนกคลัง (Warehouse)",
        "badge_color": "bg-amber-100 text-amber-700 border-amber-300",
    },
    "accounting": {
        "role_title": "4. แผนกบัญชี (Accounting)",
        "badge_color": "bg-emerald-100 text-emerald-700 border-emerald-300",
    },
}

ROLE_PERMISSIONS_MAP = {
    "admin": {
        "title": "1. admin (ผู้ดูแลระบบสูงสุด)",
        "canViewProducts": True,
        "canEditProducts": True,
        "canDeleteProducts": True,
        "canViewCustomers": True,
        "canEditCustomers": True,
        "canDeleteCustomers": True,
        "canViewInventory": True,
        "canStockInAdjust": True,
        "canConfirmFulfill": True,
        "canViewHistoryStock": True,
        "canCreateQT": True,
        "canCreateDORC": True,
        "canCreateINV": True,
        "canSetVatAndTerms": True,
        "canCancelDocs": True,
        "canViewSalesReports": True,
        "canViewMoMYoY": True,
        "canManageUsers": True,
    },
    "sales": {
        "title": "2. แผนกขาย (Sales)",
        "canViewProducts": True,
        "canEditProducts": False,
        "canDeleteProducts": False,
        "canViewCustomers": True,
        "canEditCustomers": True,
        "canDeleteCustomers": False,
        "canViewInventory": True,
        "canStockInAdjust": False,
        "canConfirmFulfill": False,
        "canViewHistoryStock": False,
        "canCreateQT": True,
        "canCreateDORC": True,
        "canCreateINV": True,
        "canSetVatAndTerms": True,
        "canCancelDocs": False,
        "canViewSalesReports": True,
        "canViewMoMYoY": False,
        "canManageUsers": False,
    },
    "warehouse": {
        "title": "3. แผนกคลัง (Warehouse)",
        "canViewProducts": True,
        "canEditProducts": True,
        "canDeleteProducts": False,
        "canViewCustomers": True,
        "canEditCustomers": False,
        "canDeleteCustomers": False,
        "canViewInventory": True,
        "canStockInAdjust": True,
        "canConfirmFulfill": True,
        "canViewHistoryStock": True,
        "canCreateQT": False,
        "canCreateDORC": True,
        "canCreateINV": False,
        "canSetVatAndTerms": False,
        "canCancelDocs": False,
        "canViewSalesReports": False,
        "canViewMoMYoY": False,
        "canManageUsers": False,
    },
    "accounting": {
        "title": "4. แผนกบัญชี (Accounting)",
        "canViewProducts": True,
        "canEditProducts": False,
        "canDeleteProducts": False,
        "canViewCustomers": True,
        "canEditCustomers": True,
        "canDeleteCustomers": False,
        "canViewInventory": True,
        "canStockInAdjust": False,
        "canConfirmFulfill": False,
        "canViewHistoryStock": True,
        "canCreateQT": False,
        "canCreateDORC": True,
        "canCreateINV": True,
        "canSetVatAndTerms": True,
        "canCancelDocs": True,
        "canViewSalesReports": True,
        "canViewMoMYoY": True,
        "canManageUsers": False,
    },
}


# =====================================================================
# 5. INITIAL SEED DATA (ข้อมูลเริ่มต้นจำลองให้ตรงกับ Frontend)
# =====================================================================

def seed_initial_data(db: Session):
    """สร้างข้อมูลเริ่มต้นหากฐานข้อมูลยังว่างอยู่ (กำหนดสิทธิ์ 4 บทบาท)"""
    if db.query(UserModel).first():
        return

    # 1. Users (4 สิทธิ์: 1.admin, 2.แผนกขาย, 3.แผนกคลัง, 4.แผนกบัญชี)
    users = [
        UserModel(
            username="admin",
            password_hash="123",
            name="คุณสมศรี มั่งคั่ง",
            role="admin",
            role_title=ROLE_METADATA["admin"]["role_title"],
            badge_color=ROLE_METADATA["admin"]["badge_color"],
            email="somsri@charoensup.co.th",
            phone="081-999-8888",
        ),
        UserModel(
            username="sales",
            password_hash="123",
            name="คุณมานะ ขายดี",
            role="sales",
            role_title=ROLE_METADATA["sales"]["role_title"],
            badge_color=ROLE_METADATA["sales"]["badge_color"],
            email="mana.sales@charoensup.co.th",
            phone="084-555-4444",
        ),
        UserModel(
            username="warehouse",
            password_hash="123",
            name="คุณสมศักดิ์ ชาญคลัง",
            role="warehouse",
            role_title=ROLE_METADATA["warehouse"]["role_title"],
            badge_color=ROLE_METADATA["warehouse"]["badge_color"],
            email="somsak.wh@charoensup.co.th",
            phone="089-777-6666",
        ),
        UserModel(
            username="accounting",
            password_hash="123",
            name="คุณวิไล บัญชีเด่น",
            role="accounting",
            role_title=ROLE_METADATA["accounting"]["role_title"],
            badge_color=ROLE_METADATA["accounting"]["badge_color"],
            email="wilai.acc@charoensup.co.th",
            phone="086-333-2222",
        ),
    ]
    db.add_all(users)

    # 2. Categories
    cat_names = [
        "ปากกาและเครื่องเขียน",
        "กระดาษและสมุด",
        "แฟ้มและอุปกรณ์จัดเก็บ",
        "เทป กาว และเครื่องเย็บ",
    ]
    cat_map = {}
    for cname in cat_names:
        c = CategoryModel(name=cname)
        db.add(c)
        db.flush()
        cat_map[cname] = c.id

    # 3. Products (หน่วยแพ็คเท่านั้น)
    products_data = [
        ("P001", "ปากกาลูกลื่นสีน้ำเงิน 0.5มม. (แพ็ค 12 ด้าม)", "ปากกาและเครื่องเขียน", 45, 65, 180, 30),
        ("P002", "ปากกาเจลลบได้ คละสี (แพ็ค 6 ด้าม)", "ปากกาและเครื่องเขียน", 120, 165, 18, 25),
        ("P003", "ดินสอกด 2B + ไส้ (แพ็ค 10 ชุด)", "ปากกาและเครื่องเขียน", 180, 240, 95, 20),
        ("P004", "ปากกาเน้นข้อความ พาสเทล (แพ็ค 5 สี)", "ปากกาและเครื่องเขียน", 60, 89, 8, 20),
        ("P005", "กระดาษถ่ายเอกสาร A4 80g (แพ็ค 5 รีม)", "กระดาษและสมุด", 420, 540, 320, 50),
        ("P006", "สมุดรายงานตราช้าง มีเส้น (แพ็ค 10 เล่ม)", "กระดาษและสมุด", 150, 210, 85, 30),
        ("P007", "กระดาษโน้ตดัชนีมีกาว (แพ็ค 12 เล่ม)", "กระดาษและสมุด", 85, 125, 45, 20),
        ("P008", "แฟ้มห่วง A4 สัน 2 นิ้ว (แพ็ค 6 เล่ม)", "แฟ้มและอุปกรณ์จัดเก็บ", 210, 290, 65, 20),
        ("P009", "ลวดเย็บกระดาษ No.10 (แพ็ค 24 กล่อง)", "เทป กาว และเครื่องเย็บ", 95, 140, 110, 25),
        ("P010", "เทปใสปิดกล่อง 2 นิ้ว (แพ็ค 6 ม้วน)", "เทป กาว และเครื่องเย็บ", 110, 160, 12, 30),
    ]
    for pid, pname, pcat, pcost, pprice, pstock, pmin in products_data:
        db.add(
            ProductModel(
                id=pid,
                name=pname,
                category_id=cat_map[pcat],
                unit="แพ็ค",
                cost=pcost,
                price=pprice,
                stock=pstock,
                min_stock=pmin,
            )
        )

    # 4. Customers
    customers_data = [
        CustomerModel(
            id="C001",
            name="บจก. ภูเก็ตศึกษาภัณฑ์",
            address="12/4 ถ.เทพกระษัตรี ต.ตลาดใหญ่ อ.เมือง จ.ภูเก็ต 83000",
            tax_id="0835562001234",
            phone="076-215888",
            credit_term="30 วัน",
            vat_type="inclusive",
        ),
        CustomerModel(
            id="C002",
            name="ร้านสมใจพาณิชย์ ป่าตอง",
            address="88/2 ถ.ราษฎร์อุทิศ 200 ปี ต.ป่าตอง อ.กะทู้ จ.ภูเก็ต 83150",
            tax_id="0833355009876",
            phone="081-8923456",
            credit_term="เงินสด",
            vat_type="none",
        ),
        CustomerModel(
            id="C003",
            name="หจก. อันดามัน ออฟฟิศ ซัพพลาย",
            address="55/9 ม.5 ต.รัษฎา อ.เมือง จ.ภูเก็ต 83000",
            tax_id="0833548002341",
            phone="076-374112",
            credit_term="45 วัน",
            vat_type="exclusive",
        ),
        CustomerModel(
            id="C004",
            name="โรงเรียนขจรเกียรติพัฒนา (แผนกพัสดุ)",
            address="100/1 ถ.วิชิตสงคราม ต.กะทู้ อ.กะทู้ จ.ภูเก็ต 83120",
            tax_id="0994000123456",
            phone="076-684444",
            credit_term="30 วัน",
            vat_type="inclusive",
        ),
    ]
    db.add_all(customers_data)

    # 5. Initial Stock Logs
    logs_data = [
        StockLogModel(
            id="L001",
            date="2026-11-15 10:30",
            type="Stock In",
            product_id="P005",
            product_name="กระดาษถ่ายเอกสาร A4 80g (แพ็ค 5 รีม)",
            qty=100,
            unit="แพ็ค",
            user_name="คุณสมศักดิ์ ชาญคลัง (3. แผนกคลัง)",
            ref="PO-0912",
            notes="รับเข้าจากโรงงาน Double A",
        ),
        StockLogModel(
            id="L002",
            date="2026-11-15 11:45",
            type="Stock Out",
            product_id="P010",
            product_name="เทปใสปิดกล่อง 2 นิ้ว (แพ็ค 6 ม้วน)",
            qty=-12,
            unit="แพ็ค",
            user_name="คุณมานะ ขายดี (2. แผนกขาย)",
            ref="DO-2611-0038",
            notes="ขายส่งร้านสมใจพาณิชย์ (ส่งเท่าที่มี)",
        ),
    ]
    db.add_all(logs_data)
    db.commit()


# =====================================================================
# 6. FASTAPI APPLICATION & ROUTES
# =====================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """สร้างตารางฐานข้อมูลและเติมข้อมูลเริ่มต้นเมื่อเปิดเซิร์ฟเวอร์"""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Charoensup Wealth Manager API",
    description="API ระบบจัดการคลังสินค้าหน่วยแพ็คและเอกสารการขาย (4 สิทธิ์: 1.admin, 2.แผนกขาย, 3.แผนกคลัง, 4.แผนกบัญชี)",
    version="1.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health Check"])
def root():
    return {
        "status": "online",
        "service": "Charoensup Wealth Manager API",
        "roles": ["admin", "sales", "warehouse", "accounting"],
        "docs_url": "/docs",
    }


# --- AUTH & USERS (4 ROLES) ---
@app.get("/api/roles/permissions", tags=["Authentication & RBAC"])
def get_role_permissions():
    """ดึงตารางสิทธิ์การใช้งานทั้ง 4 บทบาท (1.admin, 2.แผนกขาย, 3.แผนกคลัง, 4.แผนกบัญชี)"""
    return ROLE_PERMISSIONS_MAP


@app.post("/api/auth/login", response_model=UserResponse, tags=["Authentication & RBAC"])
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(UserModel)
        .filter(UserModel.username == payload.username.strip().lower())
        .first()
    )
    if not user or user.password_hash != payload.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง",
        )
    return user


@app.get("/api/users", response_model=List[UserResponse], tags=["Authentication & RBAC"])
def get_users(db: Session = Depends(get_db)):
    return db.query(UserModel).all()


@app.post("/api/users", response_model=UserResponse, tags=["Authentication & RBAC"])
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    """เพิ่มบัญชีพนักงานใหม่ภายใต้ 4 สิทธิ์หลัก (admin, sales, warehouse, accounting)"""
    uname = payload.username.strip().lower()
    if db.query(UserModel).filter(UserModel.username == uname).first():
        raise HTTPException(status_code=400, detail="ชื่อผู้ใช้งานนี้มีอยู่ในระบบแล้ว")

    meta = ROLE_METADATA[payload.role]
    new_user = UserModel(
        username=uname,
        password_hash=payload.password,
        name=payload.name.strip(),
        role=payload.role,
        role_title=meta["role_title"],
        badge_color=meta["badge_color"],
        email=payload.email.strip(),
        phone=payload.phone,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


# --- CATEGORIES & PRODUCTS ---
@app.get("/api/categories", response_model=List[CategoryResponse], tags=["Products & Categories"])
def get_categories(db: Session = Depends(get_db)):
    return db.query(CategoryModel).all()


@app.post("/api/categories", response_model=CategoryResponse, tags=["Products & Categories"])
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    exists = db.query(CategoryModel).filter(CategoryModel.name == payload.name.strip()).first()
    if exists:
        raise HTTPException(status_code=400, detail="หมวดหมู่นี้มีอยู่ในระบบแล้ว")
    new_cat = CategoryModel(name=payload.name.strip())
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat


@app.get("/api/products", response_model=List[ProductResponse], tags=["Products & Categories"])
def get_products(db: Session = Depends(get_db)):
    products = db.query(ProductModel).all()
    return [
        ProductResponse(
            id=p.id,
            name=p.name,
            category=p.category_rel.name if p.category_rel else "",
            unit=p.unit,
            cost=p.cost,
            price=p.price,
            stock=p.stock,
            min_stock=p.min_stock,
        )
        for p in products
    ]


@app.post("/api/products", response_model=ProductResponse, tags=["Products & Categories"])
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    cat = db.query(CategoryModel).filter(CategoryModel.name == payload.category).first()
    if not cat:
        cat = CategoryModel(name=payload.category)
        db.add(cat)
        db.flush()

    new_id = payload.id or f"P{int(datetime.utcnow().timestamp()) % 10000:04d}"
    prod = ProductModel(
        id=new_id,
        name=payload.name,
        category_id=cat.id,
        unit="แพ็ค",
        cost=payload.cost,
        price=payload.price,
        stock=payload.stock,
        min_stock=payload.min_stock,
    )
    db.add(prod)
    db.commit()
    db.refresh(prod)
    return ProductResponse(
        id=prod.id,
        name=prod.name,
        category=cat.name,
        unit=prod.unit,
        cost=prod.cost,
        price=prod.price,
        stock=prod.stock,
        min_stock=prod.min_stock,
    )


@app.delete("/api/products/{product_id}", tags=["Products & Categories"])
def delete_product(product_id: str, db: Session = Depends(get_db)):
    prod = db.query(ProductModel).filter(ProductModel.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="ไม่พบสินค้าที่ต้องการลบ")
    db.delete(prod)
    db.commit()
    return {"message": f"ลบสินค้า {product_id} เรียบร้อยแล้ว"}


# --- CUSTOMERS ---
@app.get("/api/customers", response_model=List[CustomerResponse], tags=["Customers"])
def get_customers(db: Session = Depends(get_db)):
    return db.query(CustomerModel).all()


@app.post("/api/customers", response_model=CustomerResponse, tags=["Customers"])
def create_customer(payload: CustomerCreate, db: Session = Depends(get_db)):
    count = db.query(CustomerModel).count()
    new_cust = CustomerModel(
        id=f"C{count + 1:03d}",
        name=payload.name,
        address=payload.address,
        tax_id=payload.tax_id,
        phone=payload.phone,
        credit_term=payload.credit_term,
        vat_type=payload.vat_type,
    )
    db.add(new_cust)
    db.commit()
    db.refresh(new_cust)
    return new_cust


@app.put("/api/customers/{customer_id}", response_model=CustomerResponse, tags=["Customers"])
def update_customer(customer_id: str, payload: CustomerCreate, db: Session = Depends(get_db)):
    cust = db.query(CustomerModel).filter(CustomerModel.id == customer_id).first()
    if not cust:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลลูกค้า")
    cust.name = payload.name
    cust.address = payload.address
    cust.tax_id = payload.tax_id
    cust.phone = payload.phone
    cust.credit_term = payload.credit_term
    cust.vat_type = payload.vat_type
    db.commit()
    db.refresh(cust)
    return cust


# --- INVENTORY & STOCK LOGS ---
@app.get("/api/stock-logs", response_model=List[StockLogResponse], tags=["Inventory & Stock"])
def get_stock_logs(db: Session = Depends(get_db)):
    return db.query(StockLogModel).order_by(StockLogModel.date.desc()).all()


@app.post("/api/inventory/adjust", response_model=StockLogResponse, tags=["Inventory & Stock"])
def adjust_or_stock_in(payload: StockActionRequest, db: Session = Depends(get_db)):
    """รับสินค้าเข้าคลัง (Stock In) หรือ ปรับยอดสต็อก (Adjust)"""
    prod = db.query(ProductModel).filter(ProductModel.id == payload.product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="ไม่พบรายการสินค้า")

    if payload.type == "Stock In":
        add_qty = max(1, abs(payload.qty))
        prod.stock += add_qty
        log_qty = add_qty
        note_text = payload.notes or "รับสินค้าเข้าคลัง"
    else:
        target_stock = max(0, payload.qty)
        log_qty = target_stock - prod.stock
        note_text = f"{payload.notes} (จาก {prod.stock} → {target_stock} แพ็ค)"
        prod.stock = target_stock

    new_log = StockLogModel(
        id=f"L{int(datetime.utcnow().timestamp()) % 100000:05d}",
        date=datetime.now().strftime("%Y-%m-%d %H:%M"),
        type=payload.type,
        product_id=prod.id,
        product_name=prod.name,
        qty=log_qty,
        unit="แพ็ค",
        user_name=payload.user_name,
        ref=payload.ref,
        notes=note_text,
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log


# --- SALES DOCUMENTS (QT, INV, DO, RC) & FULFILLMENT ---
def serialize_document(doc: DocumentModel) -> DocumentResponse:
    return DocumentResponse(
        id=doc.id,
        code=doc.code,
        type=doc.type,
        type_name=doc.type_name,
        date=doc.date,
        customer=CustomerResponse.model_validate(doc.customer),
        items=[
            DocumentItemSchema(
                product_id=it.product_id,
                name=it.product_name,
                qty=it.qty,
                ordered_qty=it.ordered_qty,
                fulfilled_qty=it.fulfilled_qty,
                backorder_qty=it.backorder_qty,
                price=it.price,
                total=it.total,
            )
            for it in doc.items
        ],
        vat_type=doc.vat_type,
        subtotal=doc.subtotal,
        vat_rate=doc.vat_rate,
        vat_amount=doc.vat_amount,
        grand_total=doc.grand_total,
        payment_terms=doc.payment_terms,
        status=doc.status,
        fulfillment_status=doc.fulfillment_status,
        fulfillment_notes=doc.fulfillment_notes,
    )


@app.get("/api/documents", response_model=List[DocumentResponse], tags=["Sales Documents"])
def get_documents(doc_type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(DocumentModel)
    if doc_type:
        query = query.filter(DocumentModel.type == doc_type.upper())
    docs = query.order_by(DocumentModel.created_at.desc()).all()
    return [serialize_document(d) for d in docs]


@app.post("/api/documents", response_model=DocumentResponse, tags=["Sales Documents"])
def create_document(payload: DocumentCreate, db: Session = Depends(get_db)):
    customer = db.query(CustomerModel).filter(CustomerModel.id == payload.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลลูกค้า")

    type_map = {
        "QT": "ใบเสนอราคา",
        "INV": "ใบวางบิล / ใบแจ้งหนี้",
        "DO": "ใบส่งสินค้า",
        "RC": "ใบเสร็จรับเงิน",
    }

    subtotal = sum(item.price * item.qty for item in payload.items)
    if payload.vat_type == "inclusive":
        vat_amount = round(subtotal - (subtotal * 100 / 107), 2)
        grand_total = round(subtotal, 2)
        vat_rate = 7.0
    elif payload.vat_type == "exclusive":
        vat_amount = round(subtotal * 0.07, 2)
        grand_total = round(subtotal + vat_amount, 2)
        vat_rate = 7.0
    else:
        vat_amount = 0.0
        grand_total = round(subtotal, 2)
        vat_rate = 0.0

    suffix = int(datetime.utcnow().timestamp()) % 10000
    doc_id = f"DOC-2611-{suffix:04d}"
    doc_code = f"{payload.type}-2611-{suffix:04d}"

    new_doc = DocumentModel(
        id=doc_id,
        code=doc_code,
        type=payload.type,
        type_name=type_map[payload.type],
        date=payload.date,
        customer_id=customer.id,
        vat_type=payload.vat_type,
        subtotal=subtotal,
        vat_rate=vat_rate,
        vat_amount=vat_amount,
        grand_total=grand_total,
        payment_terms=payload.payment_terms,
        status="เสร็จสิ้น" if payload.type == "RC" else "รอจัดส่ง/รอชำระเงิน",
        fulfillment_status="รอจัดส่ง" if payload.type == "DO" else "ส่งครบแล้ว",
    )
    db.add(new_doc)
    db.flush()

    for it in payload.items:
        db.add(
            DocumentItemModel(
                document_id=new_doc.id,
                product_id=it.product_id,
                product_name=it.name,
                qty=it.qty,
                ordered_qty=it.qty,
                price=it.price,
                total=it.price * it.qty,
            )
        )

    db.commit()
    db.refresh(new_doc)
    return serialize_document(new_doc)


@app.post("/api/documents/{doc_id}/fulfill", response_model=DocumentResponse, tags=["Sales Documents"])
def confirm_fulfillment(doc_id: str, payload: FulfillmentRequest, db: Session = Depends(get_db)):
    """ยืนยันการจัดส่งสินค้า (ส่งครบ / ส่งเท่าที่มีในสต็อกจริง / ขาดส่ง) และตัดสต็อกอัตโนมัติ"""
    doc = db.query(DocumentModel).filter(DocumentModel.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="ไม่พบเอกสารที่ต้องการยืนยันจัดส่ง")

    if payload.mode == "full":
        doc.status = "จัดส่งครบถ้วนแล้ว"
        doc.fulfillment_status = "ส่งครบแล้ว"
    elif payload.mode == "available":
        doc.status = "ส่งตามสต็อกที่มีจริง (ค้างส่งส่วนที่เหลือ)"
        doc.fulfillment_status = "ส่งเท่าที่มีในสต็อกจริง"
    else:
        doc.status = "ขาดส่ง (รอสต็อกสินค้าเข้าเพิ่ม)"
        doc.fulfillment_status = "ขาดส่ง"

    doc.fulfillment_notes = payload.delivery_notes

    for item in doc.items:
        prod = db.query(ProductModel).filter(ProductModel.id == item.product_id).first()
        if not prod:
            continue

        ordered = item.ordered_qty or item.qty
        if payload.mode == "full":
            shipped = min(ordered, prod.stock)
        elif payload.mode == "available":
            shipped = min(ordered, prod.stock)
        else:
            shipped = 0

        item.ordered_qty = ordered
        item.fulfilled_qty = shipped
        item.backorder_qty = max(0, ordered - shipped)

        if shipped > 0:
            prod.stock = max(0, prod.stock - shipped)
            db.add(
                StockLogModel(
                    id=f"L{int(datetime.utcnow().timestamp()) % 100000:05d}",
                    date=datetime.now().strftime("%Y-%m-%d %H:%M"),
                    type="Stock Out",
                    product_id=prod.id,
                    product_name=prod.name,
                    qty=-shipped,
                    unit="แพ็ค",
                    user_name=payload.user_name,
                    ref=doc.code,
                    notes=f"ตัดสต็อกจากการจัดส่ง ({doc.fulfillment_status})",
                )
            )

    db.commit()
    db.refresh(doc)
    return serialize_document(doc)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)