CREATE DATABASE IF NOT EXISTS virtual_trial_room;
USE virtual_trial_room;




CREATE TABLE Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(255) NOT NULL,
  role ENUM('buyer', 'seller', 'dealer', 'admin') DEFAULT 'buyer',
  address TEXT NOT NULL,
  businessName VARCHAR(255),
  profileImage VARCHAR(255),
  isVerified BOOLEAN DEFAULT FALSE,
  accountStatus ENUM('verified', 'suspended', 'pending') DEFAULT 'verified',
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);




CREATE TABLE Products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(255) NOT NULL,
  brand VARCHAR(255) NOT NULL,
  gender ENUM('men', 'women', 'kids', 'unisex') DEFAULT 'unisex',
  size VARCHAR(255),
  color VARCHAR(255),
  material VARCHAR(255),
  price DECIMAL(10, 2) NOT NULL,
  discountPrice DECIMAL(10, 2),
  productType ENUM('new', 'used') NOT NULL,
  stock INT NOT NULL DEFAULT 1,
  images TEXT, -- Stores JSON array as string
  seller INT NOT NULL,
  sellerRole ENUM('seller', 'dealer') NOT NULL,
  status ENUM('active', 'inactive', 'pending', 'rejected') DEFAULT 'active',
  location VARCHAR(255) NOT NULL,
  shippingInfo TEXT,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (seller) REFERENCES Users(id) ON DELETE CASCADE
);



CREATE TABLE Orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  buyerId INT NOT NULL,
  totalAmount DECIMAL(10, 2) NOT NULL,
  orderStatus ENUM('pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned') DEFAULT 'pending',
  shippingAddress TEXT NOT NULL,
  paymentMethod VARCHAR(255),
  paymentStatus ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (buyerId) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE OrderItems (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL,
  productId INT NOT NULL,
  sellerId INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (orderId) REFERENCES Orders(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES Products(id) ON DELETE CASCADE,
  FOREIGN KEY (sellerId) REFERENCES Users(id) ON DELETE CASCADE
);




CREATE TABLE Wishlists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  productId INT NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES Products(id) ON DELETE CASCADE
);







