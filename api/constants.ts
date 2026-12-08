interface ModuleSettings {
  [key: string]: string;
}



const constants = {
  objectIdRegex : /^[0-9a-fA-F]{24}$/,
  SALT: 10,
  JWT_SECRET: process.env.JWT_SECRET || "",
  MAXUSERDOCSIZE: 10,
  URI: process.env.MONGO_URI || "",
  DB: {
    ROLE: "role",
    ORGANIZATION: "organization",
    USER: "user",
    WAREHOUSE: "warehouse",
    PERMISSION: "permission",
    NOTIFICATION: "notification",
    COUNTER: "counter",
    ABOUTUS: "aboutus",
    RETURNPOLICY: "returnpolicy",
    NEWSLETTER: "newsletter",
    CONTACTUS: "contactus",
    BANNER: "banner",
    BOOKING: "Booking",
    SERVICE: "Service",
    PLAN: "plan",
    SUBSCRIPTION: "subscription",
    BANK: "bank",
    ORDER: "order",
    BANKTRANSACTION: "banktransaction",
    FINANCIALTRANSACTION: "financialtransaction",
    BALANCESHEET: "balancesheet",
    INCOMESTATEMENT: "incomestatement",
    INQUIRY: "inquiry",
    MESSAGE: "message",
    CONVERSATION: "conversation",
    REVIEW: "review",
    COUPON: "coupon",
    COUPONLIST: "couponlist",

    // products 
    PRODUCTCATEGORY: "productcategory",
    PRODUCTSUBCATEGORY: "productsubcategory",
    PRODUCTBRAND: "productbrand",
    PRODUCT: "product",
    INVENTORY: "inventory",
    TRANSACTION: "transaction",
    CART: "cart",
    EXPENSESCATEGORY: "expensescategory",
    EXPENSES: "expenses",

    // hrm controller 
    ATTENDANCE: "attendance",
    LEAVE: "leave",
    SHIFT: "shift",
    SHIFTCONFIGURATION: "shiftconfiguration",
    ASSIGNSHIFT: "shiftassignment",
    ALLOWANCE: "allowance",
    DEDUCTION: "deduction",
    SALARYINVOICE: "salaryinvoice",
    FINGERPRINT: "fingerprint",
    SYSTEMSETTING: "systemsetting",

    // cargo section 
    VEHICLEPROFILE: "vehicleprofile",
    VEHICLEASSIGNMENT: "vehicleassignment",
    FOOTER: "footer",

  },
  SUPERADMIN: {
    email: process.env.SUPER_ADMIN_EMAIL || "",
    password: process.env.SUPER_ADMIN_PASS || "",
  },
  

  NotificationType: {
  // order management 
  ORDERPLACED : "ORDERPLACED",
  ORDERSHIPPED : "ORDERSHIPPED",
  ORDERDELIVERED : "ORDERDELIVERED",
  ORDERCANCELLED : "ORDERCANCELLED",
  ORDERRETURNED : "ORDERRETURNED",

  // Offer product notification 
  NEWSTOCKOFFER:"NEWSTOCKOFFER"

},
  GENDERENUM:["MALE", "FEMALE", "OTHER"],
  DELIVERYSTATUS:["PENDING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"],
  ATTENDANCESTATUSENUM:["PRESENT", "ABSENT", "LEAVE", "LATE"],
  NOTIFICATIONSTATUS:["READ", "UNREAD"],
  PRODUCTTYPE:["PART", "PRODUCT"],
  INQUIRYSTATUS:["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"],
  NOTIFICATIONTYPE:["INFO", "ALERT", "REMINDER", "NOTIFICATION", "MESSAGE", "CUSTOM"],

  // campaign section 
  CAMPAIGNOBJECTIVES:[
      "BRAND_AWARENESS",
      "REACH",
      "TRAFFIC",
      "ENGAGEMENT",
      "APP_INSTALLS",
      "VIDEO_VIEWS",
      "LEAD_GENERATION",
      "CONVERSIONS",
      "PRODUCT_CATALOG_SALES",
      "STORE_VISITS",
  ],
  // subscription 
  SERVICE_STATUS: ["ACTIVE", "INACTIVE"],
  SUBSCIRPTION_PLAN_STATUS: ["INACTIVE", "ACTIVE", "EXPIRED", "CANCELLED", "UPGRADED", "DOWNGRADED"],
  BOOKINGSTATUS: ["PENDING", "ACCEPTED", "DECLINED",],
  TRANSACTIONTYPE: ["SALE", "PURCHASE", "PURCHASERETURN", "SALESRETURN", "WITHDRAW", "RESTOCK"],
  ACCEPTEDSTATUS: ["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"],
  SERVICE_TYPE: [
    "CATERING", 
    "DECORATION", 
    "AUDIO_VISUAL", 
    "SEATING", 
    "LIGHTING", 
    "CLEANING", 
    "SECURITY", 
    "TRANSPORTATION", 
    "PARKING", 
    "WIFI", 
    "EVENT_PLANNING", 
    "STAGE_SETUP", 
    "POWER_BACKUP", 
    "ACCOMMODATION", 
    "TRANSPORTATION", 
    "ENTERTAINMENT", 
    "PHOTOGRAPHY", 
    "VIDEOGRAPHY", 
    "CUSTOM_THEME",
    "FOOD_AND_BEVERAGE",
    "OTHER"
  ],
  LEAVETYPE: [
    'CASUAL',
    'SICK',
    'EARNED',
    'MATERNITY',
    'PATERNITY',
    'UNPAID',
    'COMP_OFF',
    'HALF_DAY',
    'OTHER',
  ],

   DAYSENUM: [
    'SUNDAY',
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
  ],

  PAYMENTSEXPENSES: {
    SALARY_PAYMENT: 'SALARY_PAYMENT',
    ADVANCE_PAYMENT: 'ADVANCE_PAYMENT',
    APPOINTMENT_PAYMENT: 'APPOINTMENT_PAYMENT',
    LABORATORY_BILL_PAYMENT: 'LABORATORY_BILL_PAYMENT',
    RADIOLOGY_BILL_PAYMENT: 'RADIOLOGY_BILL_PAYMENT',
    OVERTIME_ALLOWANCE: 'OVERTIME_ALLOWANCE',
    SURGERY_INCENTIVES: 'SURGERY_INCENTIVES',
    BONUSES: 'BONUSES',
    TRAVEL_ALLOWANCE: 'TRAVEL_ALLOWANCE',
    TRAINIG_COST: 'TRAINIG_COST',
    PROTECTIVE_GEARS: 'PROTECTIVE_GEARS',
    SALES_VOUCHER: 'SALES_VOUCHER',
    SALES_RETURN_VOUCHER: 'SALES_RETURN_VOUCHER',
    PURCHASE_VOUCHER: 'PURCHASE_VOUCHER',
    PURCHASE_RETURN_VOUCHER: 'PURCHASE_RETURN_VOUCHER',
    AMBULANCE_INCOME: 'AMBULANCE_INCOME',
    AMBULANCE_MAINTAINANCE: 'AMBULANCE_MAINTAINANCE',
    WARD_CHARGE: 'WARD_CHARGE',
    DONATION_INCOME: 'DONATION_INCOME',
    DONATION_EXPENSE: 'DONATION_EXPENSE',
    BLOOD_BANK_INCOME: 'BLOOD_BANK_INCOME',
    BLOOD_BANK_EXPENSE: 'BLOOD_BANK_EXPENSE',
    ORGAN_DONATION_INCOME: 'ORGAN_DONATION_INCOME',
    ORGAN_DONATION_EXPENSE: 'ORGAN_DONATION_EXPENSE',
    OTHER: 'OTHER',
  },

  LEAVESTATUS: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'REVOKED'],
  ALLOWANCECAT: ['PERCENTAGE', 'FLAT'],
  
  ORGANIZATIONGOAL:[
      "IMPRESSIONS", "REACH", "LINK_CLICKS", "ENGAGEMENT", 
      "CONVERSIONS", "LEAD_GENERATION", "EVENT_RESPONSES"
    ],
  CAMPAIGNSTATUS:["ACTIVE", "PAUSED", "DELETED", "ARCHIVED"],
  BILLINGEVENT:["IMPRESSIONS", "LINK_CLICKS", "THRUPLAY"],
  BIDSTRATEGY:[
   "LOWEST_COST", "COST_CAP", "BID_CAP"
  ],
  CALLTOACTION:[
        "BOOK_TRAVEL", "CONTACT_US", "DOWNLOAD", "LEARN_MORE", 
        "SHOP_NOW", "SIGN_UP", "SUBSCRIBE", "LIKE_PAGE"
      ],

  CAMPAIGNBUYINGTYPE:[
    "AUCTION",
    "RESERVED",
    "FIXED_CPM",
    "REACH_AND_FREQUENCY"
  ],
  PAYMENTMETHOD:[
    "COD",
    "BANK",
    "ESEWA",
  ],
  PAYMENTSTATUS:[
    "PENDING",
    "COMPLETED",
    "PARTIALLY_PAID",
  ],
  PRODUCTTRANSACTION:[
    "PENDING",
    "SHIPPED",
    "COMPLETED",
    "CANCELLED",

  ],
  REQUESTTYPE:[
    "ORDER",
    "MANUFACTURE",
  ],


  ATTENDANCESTATUS: {
    PRESENT: "present",
    ABSENT: "absent",
    LATE: "late",
    LEAVE: "leave",
    ONGOING: "ongoing",
  },

  ROLEENUM:[
    "SUPERADMIN",
    "ADMIN",
    "MANUFACTURER",
    "WHOLESALER",
    "RETAILER",
    "CUSTOMER",
    "IMPORTER",
    ],
    
  USERROLE: {
    SUPERADMIN: "SUPERADMIN",
    ADMIN: "ADMIN",
    MANUFACTURER: "MANUFACTURER",
    WHOLESALER: "WHOLESALER",
    RETAILER: "RETAILER",
    CUSTOMER: "CUSTOMER",
    IMPORTER: "IMPORTER",
  },

  OBJECTREGEX: /^[a-f\d]{24}$/i,
  
   PERMISSIONS: {
        NONE: 'NONE',
        READ: 'READ',
        CREATE: 'WRITE',
        UPDATE: 'UPDATE',
        DELETE: 'DELETE',
    },

    PERMISSION_LEVELS: {
        NONE: 0, // 0000
        READ: 1 << 0, // 0001
        WRITE: 1 << 1, // 0010
        UPDATE: 1 << 2, // 0100
        DELETE: 1 << 3, // 1000
    },
    PERMISSION_COMBINATIONS: {
        NONE: 0, // 0
        READ_ONLY: 1, // 1
        READ_WRITE: 1 | (1 << 1), // 3
        READ_WRITE_UPDATE: 1 | (1 << 1) | (1 << 2), // 7
        FULL_ACCESS: 1 | (1 << 1) | (1 << 2) | (1 << 3), // 15
    },

    PERMISSIONMODULES: {
        Dashboard: 10001,
        Patient: 10007,
        MedicalStaff: 10008,
        NonMedicalStaff: 10014,
        TokenList: 10015,
        TokenConfiguration: 10016,
        ShiftManagement: 10017,
        Attendance: 10021,
        BedAllocation: 10022,
        OPD: 10025,
        IPD: 10028,
        Emergency: 10029,
        OperationTheater: 10030,
        Certificate: 10033,
        Ambulance: 10034,
        Inventory: 10039,
        Donor: 10043,
        TestRequest: 10046,
        TestResult: 10047,
        LabInventory: 10048,
        Purchase: 10051,
        BillingAndPayments: 10052,
        TestConfig: 10055,
        RadiologyPurchase: 10059,
        RadiologyResult: 10060,
        RadiologyTestRequest: 10061,
        RadiologyInventory: 10062,
        RadiologyBillingAndPayment: 10065,
        RadiologyTestConfig: 10068,
        CanteenPurchase: 10071,
        CanteenMenuList: 10072,
        CanteenDietChart: 10073,
        CanteenInventory: 10074,
        CanteenBillingFinance: 10077,
        FinancialOperation: 10080,
        Payroll: 10083,
        ExpensesManagement: 10086,
        PurchaseManagement: 10089,
        BankingDetails: 10094,
        Settings: 10097,
        CommissionManagement: 10103,
        ReportSection: 10107,
        PricingConfiguration: 10108,
        POS: 10112,
        MedicineRequest: 10113,
        MedicineInventory: 10114,
        FinanceSection: 10117,

    },

    PERMISSIONSUBMODULES: {
        AdminDashboard: 10002,
        DoctorDashboard: 10003,
        AccountDashboard: 10004,
        LabDashboard: 10005,
        RadiologyDashboard: 10006,
        DoctorList: 10009,
        Nurse: 10010,
        Pharmacist: 10011,
        LabTechnician: 10012,
        Reviews: 10013,
        DailyList: 10018,
        DailyConfig: 10019,
        DailyAssign: 10020,
        BedAllocationList: 10023,
        RoomDetails: 10024,
        AppointmentList: 10026,
        GeneralCheckup: 10027,
        AssignOT: 10031,
        OTConfiguration: 10032,
        AmbulanceType: 10035,
        AmbulanceList: 10036,
        AmbulanceInquiry: 10038,
        InventoryList: 10040,
        ProductList: 10041,
        CategoryList: 10042,
        DonorList: 10044,
        BloodBank: 10045,
        LabInventoryList: 10049,
        LabProductList: 10050,
        InvoiceList: 10053,
        DepartmentConfigList: 10056,
        DepartmentSubCategoryConfig: 10057,
        TestTypeConfig: 10058,
        RadiologyInventoryList: 10063,
        RadiologyProductList: 10064,
        RadiologyInvoiceList: 10066,
        RadiologyServiceTypeList: 10069,
        RadiologyTestTypeList: 10070,
        CanteenInventoryList: 10075,
        CanteenProductList: 10076,
        CanteenInvoiceList: 10078,
        CanteenMealPriceList: 10079,
        FinancialInvoice: 10081,
        FinancialPayment: 10082,
        PayrollList: 10084,
        PayrollConfig: 10085,
        ExpenseList: 10087,
        ExpenseCategory: 10088,
        PurchaseList: 10090,
        PurchaseReturn: 10092,
        VendorList: 10093,
        BankingDetails: 10095,
        TransactionDetails: 10096,
        UserManagement: 10099,
        RoleManagement: 10098,
        DepartmentConfig: 10100,
        WardConfig: 10101,
        NotificationSetUp: 10102,
        TypesService: 10105,
        CommissionConfig: 10106,
        ServiceItemList: 10109,
        ServiceCategoryList: 10110,
        ServiceTypeList: 10111,
        PharmacyInventoryList: 10115,
        PharmacyProductList: 10116,
        FinanceExpenses: 10118,
        FinanceSales: 10119,
        FinanceReports: 10120,
    },

    MODULE_SUBMODULE_MAP: {
        10001: [10002, 10003, 10004, 10005, 10006], // Dashboard
        10007: [], // Patient
        10008: [10009, 10010, 10011, 10012, 10013], // MedicalStaff
        10014: [], // NonMedicalStaff
        10015: [], // TokenList
        10016: [], // TokenConfiguration
        10017: [10018, 10019, 10020,], // ShiftManagement
        10021: [], // Attendance
        10022: [10023, 10024], // BedAllocation
        10025: [10026, 10027], // OPD
        10028: [], // IPD
        10029: [], // Emergency
        10030: [10031, 10032], // OperationTheater
        10033: [], // Certificate
        10034: [10035, 10036, 10037, 10038], // Ambulance
        10039: [10040, 10041, 10042], // Inventory
        10043: [10044, 10045], // Donor
        10046: [], // TestRequest
        10047: [], // TestResult
        10048: [10049, 10050], // LabInventory
        10051: [], // Purchase
        10052: [10053], // BillingAndPayments
        10055: [10056, 10057, 10058], // TestConfig
        10059: [], // RadiologyPurchase
        10060: [], // RadiologyResult
        10061: [], // RadiologyTestRequest
        10062: [10063, 10064], // RadiologyInventory
        10065: [10066], // RadiologyBillingAndPayment
        10068: [10069, 10070], // RadiologyTestConfig
        10071: [], // CanteenPurchase
        10072: [], // CanteenMenuList
        10073: [], // CanteenDietChart
        10074: [10075, 10076], // CanteenInventory
        10077: [10078, 10079], // CanteenBillingFinance
        10080: [10081, 10082], // FinancialOperation
        10083: [10084, 10085], // Payroll
        10086: [10087, 10088], // ExpensesManagement
        10089: [10090, 10092, 10093], // PurchaseManagement
        10094: [10095, 10096], // BankingDetails
        10097: [10098, 10099, 10100, 10101, 10102], // Settings
        10103: [10105, 10106], // CommissionManagement
        10107: [], // ReportSection
        10108: [10109, 10110, 10111], // PricingConfiguration
        10112: [], // Pharmacy Management POS
        10113: [], // MedicineRequest
        10114: [10115, 10116], // MedicineInventory
        10117: [10118, 10119, 10120], // Finance Section
    },

} as const;

export default constants;
