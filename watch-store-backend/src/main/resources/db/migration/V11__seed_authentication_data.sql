-- =====================================================
-- ROLES
-- =====================================================

INSERT INTO roles (id, name, description)
VALUES
    (UUID(), 'CUSTOMER', 'Customer who purchases products from the store'),
    (UUID(), 'ADMIN', 'Administrator with full access to the system');


-- =====================================================
-- PERMISSIONS
-- =====================================================

INSERT INTO permissions (id, name, description)
VALUES

    -- =========================
    -- USER / ACCOUNT
    -- =========================

    (UUID(), 'USER_READ',
        'View own user information'),

    (UUID(), 'USER_UPDATE',
        'Update own user information'),

    (UUID(), 'USER_DELETE',
        'Delete own account'),

    (UUID(), 'USER_ADMIN',
        'Manage all users'),


    -- =========================
    -- SESSION
    -- =========================

    (UUID(), 'SESSION_READ',
        'View own sessions'),

    (UUID(), 'SESSION_REVOKE',
        'Revoke own sessions'),

    (UUID(), 'SESSION_ADMIN',
        'Manage all user sessions'),


    -- =========================
    -- PRODUCT
    -- =========================

    (UUID(), 'PRODUCT_READ',
        'View products'),

    (UUID(), 'PRODUCT_CREATE',
        'Create products'),

    (UUID(), 'PRODUCT_UPDATE',
        'Update products'),

    (UUID(), 'PRODUCT_DELETE',
        'Delete products'),


    -- =========================
    -- CATEGORY
    -- =========================

    (UUID(), 'CATEGORY_READ',
        'View product categories'),

    (UUID(), 'CATEGORY_CREATE',
        'Create product categories'),

    (UUID(), 'CATEGORY_UPDATE',
        'Update product categories'),

    (UUID(), 'CATEGORY_DELETE',
        'Delete product categories'),


    -- =========================
    -- CART
    -- =========================

    (UUID(), 'CART_READ',
        'View own shopping cart'),

    (UUID(), 'CART_UPDATE',
        'Add, update and remove items from own cart'),


    -- =========================
    -- ORDER
    -- =========================

    (UUID(), 'ORDER_READ',
        'View own orders'),

    (UUID(), 'ORDER_CREATE',
        'Create orders'),

    (UUID(), 'ORDER_CANCEL',
        'Cancel own eligible orders'),

    (UUID(), 'ORDER_ADMIN',
        'Manage all orders'),


    -- =========================
    -- INVENTORY
    -- =========================

    (UUID(), 'INVENTORY_READ',
        'View product inventory'),

    (UUID(), 'INVENTORY_UPDATE',
        'Update product inventory'),


    -- =========================
    -- WISHLIST
    -- =========================

    (UUID(), 'WISHLIST_READ',
        'View own wishlist'),

    (UUID(), 'WISHLIST_UPDATE',
        'Add and remove items from own wishlist');


-- =====================================================
-- CUSTOMER PERMISSIONS
-- =====================================================

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'CUSTOMER'
  AND p.name IN (

      -- Account
      'USER_READ',
      'USER_UPDATE',
      'USER_DELETE',

      -- Session
      'SESSION_READ',
      'SESSION_REVOKE',

      -- Product browsing
      'PRODUCT_READ',

      -- Category browsing
      'CATEGORY_READ',

      -- Shopping cart
      'CART_READ',
      'CART_UPDATE',

      -- Shopping / orders
      'ORDER_READ',
      'ORDER_CREATE',
      'ORDER_CANCEL',

      -- Wishlist
      'WISHLIST_READ',
      'WISHLIST_UPDATE'
  );


-- =====================================================
-- ADMIN PERMISSIONS
-- =====================================================

-- ADMIN receives every permission defined in the system.

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'ADMIN';