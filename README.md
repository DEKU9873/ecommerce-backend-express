# Ecommerce Backend API

مشروع Backend API لمتجر إلكتروني باستخدام Express.js و MongoDB

## التثبيت والإعداد

```bash
# 1. تثبيت الحزم
npm install

# 2. إنشاء ملف .env من .env.example
cp .env.example .env

# 3. تعديل المتغيرات في .env
# 4. تشغيل المشروع
npm run dev
```

## 📁 البنية الأساسية (File Structure)

```
Ecommerce backend/
├── config/
│   └── database.js               # إعدادات الاتصال بقاعدة البيانات
├── controllers/
│   ├── authController.js         # controllers المصادقة
│   ├── addressController.js      # controllers العناوين
│   ├── categoryController.js     # controllers التصنيفات
│   ├── subcategoryController.js  # controllers التصنيفات الفرعية
│   ├── brandController.js        # controllers البراندات
│   ├── productController.js      # controllers المنتجات
│   ├── reviewController.js       # controllers المراجعات
│   ├── cartController.js         # controllers عربة التسوق
│   ├── wishlistController.js     # controllers المفضلة
│   └── orderController.js        # controllers الطلبات
├── middleware/
│   ├── authMiddleware.js         # middleware للتحقق من JWT
│   └── uploadMiddleware.js       # middleware رفع الصور
├── models/
│   ├── User.js                   # نموذج المستخدم
│   ├── Address.js                # نموذج العناوين
│   ├── Category.js               # نموذج التصنيفات
│   ├── Subcategory.js            # نموذج التصنيفات الفرعية
│   ├── Brand.js                  # نموذج البراندات
│   ├── Product.js                # نموذج المنتجات
│   ├── Review.js                 # نموذج المراجعات
│   ├── Cart.js                   # نموذج عربة التسوق
│   ├── Wishlist.js               # نموذج المفضلة
│   └── Order.js                  # نموذج الطلبات
├── routes/
│   ├── authRoutes.js             # مسارات المصادقة
│   ├── addressRoutes.js          # مسارات العناوين
│   ├── categoryRoutes.js         # مسارات التصنيفات
│   ├── subcategoryRoutes.js      # مسارات التصنيفات الفرعية
│   ├── brandRoutes.js            # مسارات البراندات
│   ├── productRoutes.js          # مسارات المنتجات
│   ├── reviewRoutes.js           # مسارات المراجعات
│   ├── cartRoutes.js             # مسارات عربة التسوق
│   ├── wishlistRoutes.js         # مسارات المفضلة
│   └── orderRoutes.js            # مسارات الطلبات
├── utils/                        # دوال مساعدة
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js                     # نقطة الدخول الرئيسية
```

## المتغيرات البيئية (.env)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d
```

## 📡 API Routes

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | تسجيل مستخدم جديد | ❌ |
| POST | `/login` | تسجيل الدخول | ❌ |
| GET | `/me` | الحصول على بيانات المستخدم الحالي | ✅ |

#### تسجيل مستخدم جديد
**POST** `/api/auth/register`

```json
{
  "fullName": "محمد أحمد",
  "phoneNumber": "0501234567",
  "email": "mohammed@example.com",
  "password": "123456",
  "confirmPassword": "123456"
}
```

#### تسجيل الدخول
**POST** `/api/auth/login`

```json
{
  "email": "mohammed@example.com",
  "password": "123456"
}
```

#### بيانات المستخدم الحالي
**GET** `/api/auth/me`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

---

### Address Routes (`/api/addresses`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إضافة عنوان جديد | ✅ User |
| GET | `/` | جميع عناوين المستخدم | ✅ User |
| GET | `/default` | الحصول على العنوان الافتراضي | ✅ User |
| GET | `/:id` | الحصول على عنوان واحد | ✅ User |
| PUT | `/:id` | تحديث عنوان | ✅ User |
| PUT | `/:id/default` | تعيين عنوان كافتراضي | ✅ User |
| DELETE | `/:id` | حذف عنوان | ✅ User |

#### إضافة عنوان جديد
**POST** `/api/addresses`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "fullName": "أحمد محمد",
  "phoneNumber": "0501234567",
  "city": "الرياض",
  "address": "حي النخيل، شارع الملك فهد",
  "postalCode": "12345",
  "isDefault": false
}
```

#### تعيين عنوان كافتراضي
**PUT** `/api/addresses/:id/default`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

---

### Category Routes (`/api/categories`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إنشاء تصنيف جديد | ✅ Admin |
| GET | `/` | الحصول على جميع التصنيفات | ❌ |
| GET | `/:id` | الحصول على تصنيف واحد | ❌ |
| PUT | `/:id` | تحديث تصنيف | ✅ Admin |
| DELETE | `/:id` | حذف تصنيف | ✅ Admin |

#### إنشاء تصنيف جديد
**POST** `/api/categories`

```json
{
  "nameAr": "إلكترونيات",
  "nameEn": "Electronics"
}
```

---

### Subcategory Routes (`/api/subcategories`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إنشاء تصنيف فرعي جديد | ✅ Admin |
| GET | `/` | الحصول على جميع التصنيفات الفرعية | ❌ |
| GET | `/:id` | الحصول على تصنيف فرعي واحد | ❌ |
| GET | `/category/:categoryId` | الحصول على التصنيفات الفرعية لتصنيف معين | ❌ |
| PUT | `/:id` | تحديث تصنيف فرعي | ✅ Admin |
| DELETE | `/:id` | حذف تصنيف فرعي | ✅ Admin |

#### إنشاء تصنيف فرعي جديد
**POST** `/api/subcategories`

```json
{
  "nameAr": "هواتف ذكية",
  "nameEn": "Smartphones",
  "category": "507f1f77bcf86cd799439011"
}
```

---

### Brand Routes (`/api/brands`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إنشاء براند جديد | ✅ Admin |
| GET | `/` | الحصول على جميع البراندات | ❌ |
| GET | `/:id` | الحصول على براند واحد | ❌ |
| PUT | `/:id` | تحديث براند | ✅ Admin |
| DELETE | `/:id` | حذف براند | ✅ Admin |

#### إنشاء براند جديد
**POST** `/api/brands`

**Content-Type:** `multipart/form-data`

**Form Data:**
- `nameAr`: سامسونج
- `nameEn`: Samsung
- `image`: (ملف صورة - اختياري)

---

### Product Routes (`/api/products`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إنشاء منتج جديد | ✅ Admin |
| GET | `/` | الحصول على جميع المنتجات (مع فلترة وترتيب) | ❌ |
| GET | `/:id` | الحصول على منتج واحد | ❌ |
| PUT | `/:id` | تحديث منتج | ✅ Admin |
| DELETE | `/:id` | حذف منتج | ✅ Admin |

#### إنشاء منتج جديد
**POST** `/api/products`

**Content-Type:** `multipart/form-data`

**Form Data:**
- `nameAr`: اسم المنتج بالعربي
- `nameEn`: اسم المنتج بالإنجليزي
- `descriptionAr`: وصف المنتج بالعربي
- `descriptionEn`: وصف المنتج بالإنجليزي
- `price`: السعر
- `priceAfterDiscount`: السعر بعد الخصم (اختياري)
- `stock`: الكمية في المخزون
- `category`: معرف التصنيف
- `subcategory`: معرف التصنيف الفرعي
- `brand`: معرف البراند
- `images`: صور المنتج (حتى 5 صور)
- `isFeatured`: منتج مميز (true/false)

#### فلترة وترتيب المنتجات
**GET** `/api/products?search=سامسونج&category=xxx&brand=xxx&sort=price&order=asc&page=1&limit=10`

**Query Parameters:**
- `search`: البحث في أسماء المنتجات (عربي أو إنجليزي)
- `category`: فلترة حسب التصنيف
- `subcategory`: فلترة حسب التصنيف الفرعي
- `brand`: فلترة حسب البراند
- `isFeatured`: المنتجات المميزة (true/false)
- `sort`: الترتيب حسب (price, createdAt, rating)
- `order`: ترتيب تصاعدي (asc) أو تنازلي (desc)
- `page`: رقم الصفحة
- `limit`: عدد المنتجات في الصفحة

**أمثلة على البحث:**
```
# البحث بالعربي
GET /api/products?search=هاتف

# البحث بالإنجليزي
GET /api/products?search=phone

# البحث مع فلترة
GET /api/products?search=سامسونج&category=507f1f77bcf86cd799439011

# البحث مع ترتيب
GET /api/products?search=laptop&sort=price&order=asc
```

**Response:**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 100,
    "count": 10,
    "page": 1,
    "pages": 10,
    "limit": 10
  }
}
```

---

### Cart Routes (`/api/cart`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | الحصول على عربة التسوق | ✅ User |
| POST | `/` | إضافة منتج إلى العربة | ✅ User |
| PUT | `/` | تحديث كمية منتج | ✅ User |
| DELETE | `/:productId` | إزالة منتج من العربة | ✅ User |
| DELETE | `/` | مسح العربة بالكامل | ✅ User |

#### إضافة منتج إلى العربة
**POST** `/api/cart`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "productId": "507f1f77bcf86cd799439011",
  "quantity": 2
}
```

#### تحديث كمية منتج
**PUT** `/api/cart`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "productId": "507f1f77bcf86cd799439011",
  "quantity": 5
}
```

#### إزالة منتج من العربة
**DELETE** `/api/cart/507f1f77bcf86cd799439011`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

---

### Wishlist Routes (`/api/wishlist`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | الحصول على المفضلة | ✅ User |
| POST | `/` | إضافة منتج إلى المفضلة | ✅ User |
| DELETE | `/:productId` | إزالة منتج من المفضلة | ✅ User |
| DELETE | `/` | مسح المفضلة بالكامل | ✅ User |
| GET | `/check/:productId` | التحقق من وجود منتج في المفضلة | ✅ User |

#### إضافة منتج للمفضلة
**POST** `/api/wishlist`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "productId": "507f1f77bcf86cd799439011"
}
```

#### إزالة منتج من المفضلة
**DELETE** `/api/wishlist/507f1f77bcf86cd799439011`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

#### التحقق من وجود منتج في المفضلة
**GET** `/api/wishlist/check/507f1f77bcf86cd799439011`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

---

### Order Routes (`/api/orders`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إنشاء طلب جديد | ✅ User |
| GET | `/myorders` | طلبات المستخدم الحالي (مع فلاتر وبحث) | ✅ User |
| GET | `/` | جميع الطلبات (مع فلاتر وبحث) | ✅ Admin |
| GET | `/:id` | الحصول على طلب واحد | ✅ User |
| PUT | `/:id/status` | تحديث حالة الطلب | ✅ Admin |
| PUT | `/:id/pay` | تحديث حالة الدفع | ✅ Admin |
| PUT | `/:id/cancel` | إلغاء الطلب | ✅ User |

#### إنشاء طلب جديد
**POST** `/api/orders`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "cartId": "6571a2b3c4d5e6f7g8h9i0j1",
  "addressId": "6571a2b3c4d5e6f7g8h9i0j2",
  "totalPrice": 550,
  "shippingPrice": 50,
  "paymentMethod": "cash"
}
```

**الحقول المطلوبة:**
- `cartId`: معرف السلة (مطلوب)
- `addressId`: معرف العنوان المحفوظ (مطلوب)
- `totalPrice`: السعر الإجمالي (مطلوب)
- `shippingPrice`: سعر الشحن (مطلوب)
- `paymentMethod`: طريقة الدفع (اختياري، القيمة الافتراضية: `cash`)

**ملاحظات:**
- يتم جلب المنتجات تلقائياً من السلة
- يتم التحقق من المخزون قبل إنشاء الطلب
- يتم تحديث المخزون تلقائياً بعد إنشاء الطلب
- يتم مسح السلة تلقائياً بعد إنشاء الطلب

#### الحصول على طلبات المستخدم (مع فلاتر وبحث)
**GET** `/api/orders/myorders`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Query Parameters:**
- `status`: فلترة حسب الحالة (`pending`, `processing`, `shipped`, `delivered`, `cancelled`)
- `isPaid`: فلترة حسب حالة الدفع (`true`, `false`)
- `isDelivered`: فلترة حسب حالة التوصيل (`true`, `false`)
- `search`: البحث في رقم الطلب أو اسم المنتج (عربي أو إنجليزي)
- `page`: رقم الصفحة (افتراضي: 1)
- `limit`: عدد النتائج في الصفحة (افتراضي: 10)

**أمثلة:**
```
# الطلبات غير المدفوعة
GET /api/orders/myorders?isPaid=false

# الطلبات التي تم توصيلها
GET /api/orders/myorders?isDelivered=true

# الطلبات قيد المعالجة
GET /api/orders/myorders?status=processing

# البحث عن منتج معين
GET /api/orders/myorders?search=laptop

# دمج الفلاتر
GET /api/orders/myorders?status=pending&isPaid=false
```

#### الحصول على جميع الطلبات - Admin (مع فلاتر وبحث)
**GET** `/api/orders`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN` (Admin)

**Query Parameters:**
- `status`: فلترة حسب الحالة
- `isPaid`: فلترة حسب حالة الدفع
- `isDelivered`: فلترة حسب حالة التوصيل
- `search`: البحث في:
  - رقم الطلب
  - اسم المستخدم
  - البريد الإلكتروني
  - رقم الهاتف
  - اسم المنتج (عربي أو إنجليزي)
- `page`: رقم الصفحة
- `limit`: عدد النتائج في الصفحة

**أمثلة:**
```
# البحث عن مستخدم
GET /api/orders?search=أحمد

# الطلبات الملغاة
GET /api/orders?status=cancelled

# الطلبات المدفوعة وغير الموصلة
GET /api/orders?isPaid=true&isDelivered=false

# البحث مع فلترة
GET /api/orders?search=laptop&status=pending
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "user": {...},
      "orderItems": [...],
      "status": "pending",
      "isPaid": false,
      "isDelivered": false,
      "totalPrice": 550,
      "shippingPrice": 50,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 50,
    "count": 10,
    "page": 1,
    "pages": 5,
    "limit": 10
  }
}
```

#### تحديث حالة الطلب
**PUT** `/api/orders/:id/status`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "status": "shipped"
}
```

**Status Values:** `pending`, `processing`, `shipped`, `delivered`, `cancelled`

---

### Review Routes (`/api/reviews`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | إنشاء مراجعة جديدة | ✅ User |
| GET | `/myreviews` | مراجعات المستخدم الحالي | ✅ User |
| GET | `/product/:productId` | مراجعات منتج معين | ❌ |
| GET | `/check/:productId` | التحقق من وجود مراجعة للمستخدم | ✅ User |
| GET | `/:id` | الحصول على مراجعة واحدة | ❌ |
| PUT | `/:id` | تحديث مراجعة | ✅ User |
| DELETE | `/:id` | حذف مراجعة | ✅ User/Admin |

#### إنشاء مراجعة جديدة
**POST** `/api/reviews`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "productId": "507f1f77bcf86cd799439011",
  "rating": 5,
  "comment": "منتج ممتاز وجودة عالية، أنصح بشرائه"
}
```

#### الحصول على مراجعات منتج
**GET** `/api/reviews/product/507f1f77bcf86cd799439011?page=1&limit=10`

#### تحديث مراجعة
**PUT** `/api/reviews/:id`

**Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

**Body:**
```json
{
  "rating": 4,
  "comment": "منتج جيد ولكن يحتاج بعض التحسينات"
}
```

## التشغيل

```bash
# Development
npm run dev

# Production
npm start
```

