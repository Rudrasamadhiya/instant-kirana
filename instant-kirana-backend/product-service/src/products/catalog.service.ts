import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { CatalogProduct } from './catalog.schema';

/** Starter catalog so search is useful from day one — broad enough that a
 *  village kirana finds most of its shelf here. (No images — those come from
 *  image suggestions when an owner first adds the product.) */
const S = (name: string, brand: string, category: string, size: string, mrp: number, region?: string): Partial<CatalogProduct> =>
  ({ name, brand, category, size, suggestedMrp: mrp, ...(region ? { region } : {}) });

/** Full state name (as saved in store profiles) → region code. */
const STATE_CODE: Record<string, string> = {
  'Madhya Pradesh': 'MP', 'Maharashtra': 'MH', 'Karnataka': 'KA', 'Kerala': 'KL',
  'Tamil Nadu': 'TN', 'Andhra Pradesh': 'AP', 'Telangana': 'TS', 'Gujarat': 'GJ',
  'Rajasthan': 'RJ', 'Punjab': 'PB', 'Haryana': 'HR', 'Delhi': 'DL',
  'Uttar Pradesh': 'UP', 'Bihar': 'BR', 'Odisha': 'OD', 'West Bengal': 'WB',
  'Chhattisgarh': 'CG', 'Jharkhand': 'JH', 'Assam': 'AS', 'Uttarakhand': 'UK',
  'Himachal Pradesh': 'HP', 'Goa': 'GA', 'Jammu & Kashmir': 'JK',
};

const SEED: Array<Partial<CatalogProduct>> = [
  // ── Milk & dairy ──
  S('Taaza Toned Milk', 'Amul', 'Dairy', '500 ml', 27), S('Taaza Toned Milk', 'Amul', 'Dairy', '1 L', 54),
  S('Gold Full Cream Milk', 'Amul', 'Dairy', '500 ml', 33), S('Gold Full Cream Milk', 'Amul', 'Dairy', '1 L', 66),
  S('Toned Milk', 'Mother Dairy', 'Dairy', '500 ml', 27), S('Toned Milk', 'Sanchi', 'Dairy', '500 ml', 26),
  S('Butter', 'Amul', 'Dairy', '100 g', 60), S('Butter', 'Amul', 'Dairy', '500 g', 285),
  S('Dahi', 'Amul', 'Dairy', '400 g', 35), S('Masti Chaas', 'Amul', 'Dairy', '1 L', 35),
  S('Cheese Slices', 'Amul', 'Dairy', '100 g', 95), S('Paneer', 'Amul', 'Dairy', '200 g', 95),
  S('Ghee', 'Amul', 'Dairy', '500 ml', 320), S('Ghee', 'Patanjali', 'Dairy', '500 ml', 300),
  S('Milk Powder', 'Amulya', 'Dairy', '200 g', 105), S('Condensed Milk Mithai Mate', 'Nestle', 'Dairy', '385 g', 145),
  // ── Ice cream ──
  S('Vanilla Ice Cream Tub', 'Amul', 'Ice Cream', '1 L', 150), S('Butterscotch Ice Cream Tub', 'Amul', 'Ice Cream', '1 L', 180),
  S('Chocobar', 'Amul', 'Ice Cream', '1 pc', 25), S('Cornetto Chocolate', 'Kwality Walls', 'Ice Cream', '1 pc', 40),
  S('Mango Dolly', 'Kwality Walls', 'Ice Cream', '1 pc', 20), S('Kulfi', 'Amul', 'Ice Cream', '1 pc', 25),
  // ── Biscuits & snacks ──
  S('Parle-G Biscuit', 'Parle', 'Snacks', '70 g', 10), S('Parle-G Biscuit', 'Parle', 'Snacks', '250 g', 30),
  S('Monaco', 'Parle', 'Snacks', '60 g', 10), S('Krackjack', 'Parle', 'Snacks', '60 g', 10),
  S('Good Day Cashew', 'Britannia', 'Snacks', '60 g', 10), S('Marie Gold', 'Britannia', 'Snacks', '250 g', 40),
  S('Bourbon', 'Britannia', 'Snacks', '100 g', 25), S('Little Hearts', 'Britannia', 'Snacks', '75 g', 30),
  S('Oreo Original', 'Cadbury', 'Snacks', '120 g', 30), S('Hide & Seek', 'Parle', 'Snacks', '100 g', 30),
  S('Lays Magic Masala', 'Lays', 'Snacks', '52 g', 20), S('Lays Classic Salted', 'Lays', 'Snacks', '52 g', 20),
  S('Kurkure Masala Munch', 'Kurkure', 'Snacks', '75 g', 20), S('Bingo Mad Angles', 'ITC', 'Snacks', '66 g', 20),
  S('Bhujia Sev', 'Haldiram', 'Snacks', '200 g', 55), S('Aloo Bhujia', 'Haldiram', 'Snacks', '200 g', 50),
  S('Moong Dal Namkeen', 'Haldiram', 'Snacks', '200 g', 55), S('Mixture', 'Haldiram', 'Snacks', '200 g', 55),
  // ── Chocolates & sweets ──
  S('Dairy Milk', 'Cadbury', 'Snacks', '1 pc', 10), S('Dairy Milk Silk', 'Cadbury', 'Snacks', '60 g', 80),
  S('KitKat', 'Nestle', 'Snacks', '1 pc', 10), S('5 Star', 'Cadbury', 'Snacks', '1 pc', 10),
  S('Munch', 'Nestle', 'Snacks', '1 pc', 10), S('Soan Papdi', 'Haldiram', 'Snacks', '250 g', 70),
  // ── Atta / rice / dal / staples ──
  S('Aashirvaad Atta', 'ITC', 'Grocery', '5 kg', 270), S('Aashirvaad Atta', 'ITC', 'Grocery', '10 kg', 530),
  S('Chakki Fresh Atta', 'Patanjali', 'Grocery', '5 kg', 240),
  S('India Gate Basmati Rice', 'India Gate', 'Grocery', '1 kg', 150), S('Kolam Rice', 'Loose', 'Grocery', '1 kg', 55),
  S('Toor Dal', 'Tata Sampann', 'Grocery', '1 kg', 180), S('Chana Dal', 'Tata Sampann', 'Grocery', '1 kg', 120),
  S('Moong Dal', 'Tata Sampann', 'Grocery', '1 kg', 140), S('Urad Dal', 'Tata Sampann', 'Grocery', '1 kg', 150),
  S('Masoor Dal', 'Loose', 'Grocery', '1 kg', 110), S('Kabuli Chana', 'Loose', 'Grocery', '500 g', 70),
  S('Tata Salt', 'Tata', 'Grocery', '1 kg', 30), S('Sugar', 'Madhur', 'Grocery', '1 kg', 50),
  S('Sugar', 'Loose', 'Grocery', '1 kg', 45), S('Jaggery (Gud)', 'Loose', 'Grocery', '500 g', 35),
  S('Besan', 'Rajdhani', 'Grocery', '500 g', 65), S('Poha', 'Loose', 'Grocery', '500 g', 30),
  S('Suji / Rava', 'Loose', 'Grocery', '500 g', 28), S('Maida', 'Loose', 'Grocery', '500 g', 25),
  S('Maggi 2-Minute Noodles', 'Nestle', 'Grocery', '70 g', 14), S('Maggi 2-Minute Noodles', 'Nestle', 'Grocery', '280 g', 56),
  S('Pasta Macaroni', 'Bambino', 'Grocery', '500 g', 55), S('Vermicelli (Sevai)', 'MTR', 'Grocery', '400 g', 45),
  // ── Oils & ghee ──
  S('Sunflower Oil', 'Fortune', 'Oil', '1 L', 145), S('Soyabean Oil', 'Fortune', 'Oil', '1 L', 130),
  S('Kachi Ghani Mustard Oil', 'Fortune', 'Oil', '1 L', 160), S('Mustard Oil', 'Engine', 'Oil', '1 L', 155),
  S('Gold Refined Oil', 'Saffola', 'Oil', '1 L', 175), S('Groundnut Oil', 'Dhara', 'Oil', '1 L', 190),
  S('Coconut Oil', 'Parachute', 'Oil', '250 ml', 75), S('Vanaspati Dalda', 'Dalda', 'Oil', '1 L', 130),
  // ── Spices & masala ──
  S('Haldi Powder', 'MDH', 'Spices', '100 g', 38), S('Mirchi Powder', 'MDH', 'Spices', '100 g', 52),
  S('Dhaniya Powder', 'MDH', 'Spices', '100 g', 40), S('Garam Masala', 'Everest', 'Spices', '50 g', 48),
  S('Chana Masala', 'MDH', 'Spices', '100 g', 65), S('Sabji Masala', 'Everest', 'Spices', '100 g', 70),
  S('Jeera Whole', 'Catch', 'Spices', '100 g', 75), S('Hing', 'Patanjali', 'Spices', '25 g', 40),
  S('Black Pepper', 'Catch', 'Spices', '50 g', 70), S('Kitchen King Masala', 'MDH', 'Spices', '100 g', 75),
  // ── Tea / coffee / beverages ──
  S('Tea Gold', 'Tata', 'Beverages', '250 g', 150), S('Red Label Tea', 'Brooke Bond', 'Beverages', '250 g', 140),
  S('Taaza Tea', 'Brooke Bond', 'Beverages', '250 g', 90), S('Wagh Bakri Tea', 'Wagh Bakri', 'Beverages', '250 g', 140),
  S('Nescafe Classic', 'Nestle', 'Beverages', '50 g', 160), S('Bru Instant Coffee', 'HUL', 'Beverages', '50 g', 140),
  S('Thums Up', 'Coca-Cola', 'Beverages', '750 ml', 45), S('Sprite', 'Coca-Cola', 'Beverages', '750 ml', 45),
  S('Mountain Dew', 'PepsiCo', 'Beverages', '750 ml', 45), S('Frooti Mango', 'Parle Agro', 'Beverages', '160 ml', 10),
  S('Maaza Mango', 'Coca-Cola', 'Beverages', '600 ml', 42), S('Bisleri Water', 'Bisleri', 'Beverages', '1 L', 20),
  S('Glucon-D Original', 'Zydus', 'Beverages', '450 g', 230), S('Rooh Afza', 'Hamdard', 'Beverages', '750 ml', 165),
  S('Bournvita', 'Cadbury', 'Beverages', '500 g', 250), S('Horlicks Classic', 'HUL', 'Beverages', '500 g', 270),
  // ── Soaps & personal care ──
  S('Lifebuoy Soap', 'HUL', 'Personal Care', '100 g', 36), S('Lux Soap', 'HUL', 'Personal Care', '100 g', 40),
  S('Dove Soap', 'HUL', 'Personal Care', '100 g', 65), S('Dettol Soap', 'Reckitt', 'Personal Care', '75 g', 40),
  S('Santoor Soap', 'Wipro', 'Personal Care', '100 g', 38), S('Pears Soap', 'HUL', 'Personal Care', '75 g', 50),
  S('Patanjali Kesh Kanti Soap', 'Patanjali', 'Personal Care', '75 g', 25),
  S('Colgate Strong Teeth', 'Colgate', 'Personal Care', '100 g', 60), S('Colgate MaxFresh', 'Colgate', 'Personal Care', '80 g', 55),
  S('Close Up Red', 'HUL', 'Personal Care', '80 g', 50), S('Dant Kanti', 'Patanjali', 'Personal Care', '100 g', 50),
  S('Clinic Plus Shampoo', 'HUL', 'Personal Care', '340 ml', 215), S('Clinic Plus Shampoo Sachet', 'HUL', 'Personal Care', '1 pc', 2),
  S('Head & Shoulders Sachet', 'P&G', 'Personal Care', '1 pc', 3), S('Parachute Hair Oil', 'Marico', 'Personal Care', '100 ml', 48),
  S('Navratna Hair Oil', 'Emami', 'Personal Care', '100 ml', 60), S('Fair & Lovely / Glow', 'HUL', 'Personal Care', '25 g', 45),
  S('Vaseline Petroleum Jelly', 'HUL', 'Personal Care', '40 g', 50), S('Boroplus Cream', 'Emami', 'Personal Care', '40 ml', 55),
  S('Whisper Choice', 'P&G', 'Personal Care', '6 pcs', 40), S('Gillette Guard Razor', 'P&G', 'Personal Care', '1 pc', 25),
  // ── Home care ──
  S('Surf Excel Easy Wash', 'HUL', 'Home Care', '1 kg', 140), S('Wheel Detergent Powder', 'HUL', 'Home Care', '1 kg', 60),
  S('Nirma Powder', 'Nirma', 'Home Care', '1 kg', 62), S('Rin Bar', 'HUL', 'Home Care', '250 g', 25),
  S('Tide Bar', 'P&G', 'Home Care', '250 g', 25), S('Vim Dishwash Bar', 'HUL', 'Home Care', '200 g', 20),
  S('Vim Liquid', 'HUL', 'Home Care', '500 ml', 115), S('Harpic Toilet Cleaner', 'Reckitt', 'Home Care', '500 ml', 98),
  S('Lizol Floor Cleaner', 'Reckitt', 'Home Care', '500 ml', 110), S('Colin Glass Cleaner', 'Reckitt', 'Home Care', '500 ml', 90),
  S('Phenyl', 'Bengal Chemicals', 'Home Care', '1 L', 75), S('Mortein Coil', 'Reckitt', 'Home Care', '10 pcs', 38),
  S('All Out Refill', 'SC Johnson', 'Home Care', '1 pc', 75), S('Odonil', 'Dabur', 'Home Care', '1 pc', 55),
  S('Garbage Bags Medium', 'Local', 'Home Care', '30 pcs', 60), S('Matchbox', 'Homelites', 'Home Care', '1 pc', 1),
  S('Candles', 'Local', 'Home Care', '6 pcs', 20),
  // ── Fasting (vrat) items — Navratri etc. ──
  S('Sabudana', 'Loose', 'Fasting / Vrat', '500 g', 45), S('Kuttu Atta', 'Loose', 'Fasting / Vrat', '500 g', 80),
  S('Singhara Atta', 'Loose', 'Fasting / Vrat', '500 g', 90), S('Makhana', 'Loose', 'Fasting / Vrat', '250 g', 120),
  S('Sendha Namak', 'Tata', 'Fasting / Vrat', '1 kg', 40), S('Moongphali (Peanuts)', 'Loose', 'Fasting / Vrat', '500 g', 60),
  S('Sabudana Papad', 'Local', 'Fasting / Vrat', '200 g', 50),
  // ── Pooja items ──
  S('Agarbatti Mogra', 'Cycle', 'Pooja', '1 pc', 25), S('Dhoop Batti', 'Mangaldeep', 'Pooja', '1 pc', 20),
  S('Camphor (Kapoor)', 'Mangalam', 'Pooja', '50 g', 45), S('Pooja Oil', 'Local', 'Pooja', '500 ml', 60),
  S('Cotton Wicks (Batti)', 'Local', 'Pooja', '1 pc', 10), S('Roli Chawal', 'Local', 'Pooja', '1 pc', 15),
  S('Gangajal', 'Local', 'Pooja', '250 ml', 25),
  // ── Baby care ──
  S('Pampers Diaper Medium', 'P&G', 'Baby Care', '10 pcs', 199), S('Cerelac Wheat', 'Nestle', 'Baby Care', '300 g', 235),
  S('Johnson Baby Powder', 'J&J', 'Baby Care', '100 g', 70), S('Johnson Baby Soap', 'J&J', 'Baby Care', '75 g', 55),
  // ── Eggs / bread / bakery ──
  S('Eggs', 'Local', 'Bakery', '6 pcs', 42), S('Eggs', 'Local', 'Bakery', '12 pcs', 84),
  S('White Bread', 'Local', 'Bakery', '400 g', 25), S('Brown Bread', 'Britannia', 'Bakery', '400 g', 40),
  S('Pav', 'Local', 'Bakery', '6 pcs', 25), S('Rusk Toast', 'Parle', 'Bakery', '200 g', 35),
  // ── Sauces / pickles / misc kitchen ──
  S('Tomato Ketchup', 'Kissan', 'Grocery', '500 g', 95), S('Mango Pickle', 'Mother\'s Recipe', 'Grocery', '400 g', 110),
  S('Papad', 'Lijjat', 'Grocery', '200 g', 60), S('Honey', 'Dabur', 'Grocery', '250 g', 135),
  S('Chyawanprash', 'Dabur', 'Grocery', '500 g', 215), S('Mustard Sauce', 'Weikfield', 'Grocery', '200 g', 75),

  // ── Milk variants (full brand coverage) ──
  S('Cow Milk', 'Amul', 'Dairy', '500 ml', 28), S('Slim & Trim Milk', 'Amul', 'Dairy', '1 L', 52),
  S('Standard Milk', 'Sanchi', 'Dairy', '500 ml', 27), S('Gold Milk', 'Sanchi', 'Dairy', '500 ml', 31),
  S('Full Cream Milk', 'Mother Dairy', 'Dairy', '500 ml', 33), S('Toned Milk', 'Mother Dairy', 'Dairy', '1 L', 54),
  S('Masti Dahi', 'Amul', 'Dairy', '200 g', 20), S('Dahi', 'Sanchi', 'Dairy', '200 g', 20),
  S('Curd', 'Mother Dairy', 'Dairy', '400 g', 35), S('Cheese Cubes', 'Britannia', 'Dairy', '200 g', 145),
  S('Fresh Cream', 'Amul', 'Dairy', '250 ml', 85),
  // ── Ice cream (incl. MP favourites) ──
  S('Vanilla Tub', 'Hocco', 'Ice Cream', '700 ml', 149), S('Choco Bar', 'Hocco', 'Ice Cream', '1 pc', 20),
  S('Vanilla Tub', 'Top N Town', 'Ice Cream', '700 ml', 140), S('Choco Bar', 'Top N Town', 'Ice Cream', '1 pc', 20),
  S('Butterscotch Cone', 'Top N Town', 'Ice Cream', '1 pc', 35), S('Feast Bar', 'Kwality Walls', 'Ice Cream', '1 pc', 35),
  // ── Chips & namkeen (price-point packs like real shelves) ──
  S('Lays Classic Salted', 'Lays', 'Snacks', '₹10 pack', 10), S('Lays Classic Salted', 'Lays', 'Snacks', '₹20 pack', 20),
  S('Lays Cream & Onion', 'Lays', 'Snacks', '₹10 pack', 10), S('Lays Cream & Onion', 'Lays', 'Snacks', '₹20 pack', 20),
  S('Lays Magic Masala', 'Lays', 'Snacks', '₹10 pack', 10),
  S('Kurkure Masala Munch', 'Kurkure', 'Snacks', '₹10 pack', 10),
  S('Kurkure Green Chutney', 'Kurkure', 'Snacks', '₹20 pack', 20),
  S('Bingo Mad Angles', 'ITC', 'Snacks', '₹10 pack', 10),
  S('Uncle Chipps Spicy Treat', 'Uncle Chipps', 'Snacks', '₹10 pack', 10),
  // ── Biscuits price points ──
  S('Parle-G Biscuit', 'Parle', 'Snacks', '₹5 pack', 5), S('Good Day Butter', 'Britannia', 'Snacks', '₹30 pack', 30),
  S('Marie Gold', 'Britannia', 'Snacks', '₹10 pack', 10), S('Hide & Seek', 'Parle', 'Snacks', '₹10 pack', 10),
  // ── Chocolates by price point (₹10 / ₹20 / ₹30 / bigger) ──
  S('Dairy Milk', 'Cadbury', 'Snacks', '₹20 pack', 20), S('Dairy Milk', 'Cadbury', 'Snacks', '₹40 pack', 40),
  S('KitKat', 'Nestle', 'Snacks', '₹20 pack', 20), S('KitKat', 'Nestle', 'Snacks', '₹30 pack', 30),
  S('5 Star', 'Cadbury', 'Snacks', '₹20 pack', 20), S('Perk', 'Cadbury', 'Snacks', '₹10 pack', 10),
  S('Gems', 'Cadbury', 'Snacks', '₹10 pack', 10), S('Melody', 'Parle', 'Snacks', '1 pc', 1),
  S('Kachha Mango Bite', 'Parle', 'Snacks', '1 pc', 1), S('Center Fresh', 'Perfetti', 'Snacks', '1 pc', 1),
  // ── Instant / ready food ──
  S('Yippee Noodles', 'ITC', 'Grocery', '₹10 pack', 10), S('Yippee Noodles', 'ITC', 'Grocery', '₹20 pack', 20),
  S('Knorr Classic Tomato Soup', 'HUL', 'Grocery', '53 g', 65), S('Pasta Masala', 'Maggi', 'Grocery', '65 g', 25),
  // ── Beverages extra ──
  S('Coca-Cola', 'Coca-Cola', 'Beverages', '250 ml', 20), S('Pepsi', 'PepsiCo', 'Beverages', '250 ml', 20),
  S('Pepsi', 'PepsiCo', 'Beverages', '1 L', 60), S('Real Mixed Fruit Juice', 'Dabur', 'Beverages', '1 L', 130),
  S('Tropicana Orange', 'PepsiCo', 'Beverages', '1 L', 140), S('Sting Energy', 'PepsiCo', 'Beverages', '250 ml', 20),
  // ── Shampoo / toothpaste extra ──
  S('Head & Shoulders Shampoo', 'P&G', 'Personal Care', '180 ml', 195),
  S('Sunsilk Black Shine Shampoo', 'HUL', 'Personal Care', '180 ml', 165),
  S('Pepsodent', 'HUL', 'Personal Care', '100 g', 55), S('Dabur Red Toothpaste', 'Dabur', 'Personal Care', '100 g', 60),
  S('Oral-B Toothbrush', 'P&G', 'Personal Care', '1 pc', 25),
  // ── Atta / oil / dal extra ──
  S('Chakki Fresh Atta', 'Fortune', 'Grocery', '5 kg', 250), S('India Gate Basmati Rice', 'India Gate', 'Grocery', '5 kg', 700),
  S('Moong Dal', 'Fortune', 'Grocery', '1 kg', 145), S('Toor Dal', 'Loose', 'Grocery', '500 g', 85),
  S('Gold Refined Oil', 'Saffola', 'Oil', '500 ml', 95), S('Mustard Oil', 'Dhara', 'Oil', '1 L', 165),
  // ── Spices extra ──
  S('Turmeric Powder', 'Catch', 'Spices', '100 g', 42), S('Chilli Powder', 'Tata Sampann', 'Spices', '100 g', 55),
  S('Coriander Powder', 'Everest', 'Spices', '100 g', 45), S('Chaat Masala', 'MDH', 'Spices', '100 g', 70),
  // ── Tea / coffee extra ──
  S('Tata Tea Premium', 'Tata', 'Beverages', '1 kg', 560), S('Nescafe Classic', 'Nestle', 'Beverages', '100 g', 310),
  // ── Detergent extra ──
  S('Surf Excel Sachet', 'HUL', 'Home Care', '₹10 pack', 10), S('Ariel Powder', 'P&G', 'Home Care', '1 kg', 150),
  S('Rin Powder', 'HUL', 'Home Care', '1 kg', 75), S('Ghadi Powder', 'Ghadi', 'Home Care', '1 kg', 60),
  // ── Stationery (full section) ──
  S('Reynolds 045 Pen', 'Reynolds', 'Stationery', '1 pc', 5), S('Cello Gripper Pen', 'Cello', 'Stationery', '1 pc', 10),
  S('Parker Beta Pen', 'Parker', 'Stationery', '1 pc', 110), S('Nataraj 621 Pencil', 'Nataraj', 'Stationery', '1 pc', 5),
  S('Apsara Platinum Pencil', 'Apsara', 'Stationery', '1 pc', 5), S('Eraser', 'Camlin', 'Stationery', '1 pc', 5),
  S('Sharpener', 'Camlin', 'Stationery', '1 pc', 5), S('Geometry Box', 'Camlin', 'Stationery', '1 pc', 120),
  S('Classmate Notebook 172 pages', 'ITC', 'Stationery', '1 pc', 60), S('Navneet Long Book', 'Navneet', 'Stationery', '1 pc', 55),
  S('Fevistik Glue Stick', 'Pidilite', 'Stationery', '1 pc', 30), S('Sketch Pens Set', 'Camlin', 'Stationery', '12 pcs', 70),
  S('A4 Paper Bundle', 'JK', 'Stationery', '100 pcs', 90), S('Stapler', 'Kangaro', 'Stationery', '1 pc', 75),
  // ── Misc daily ──
  S('Agarbatti 3-in-1', 'Mangaldeep', 'Pooja', '1 pc', 30), S('Shoe Polish Black', 'Cherry Blossom', 'Home Care', '40 g', 45),
  S('Battery AA', 'Eveready', 'Home Care', '2 pcs', 30), S('LED Bulb 9W', 'Philips', 'Home Care', '1 pc', 99),
  S('Hair Comb', 'Local', 'Personal Care', '1 pc', 20), S('Nail Cutter', 'Local', 'Personal Care', '1 pc', 30),

  // ════ TIER-2/3 & REGIONAL BRANDS — the real village/small-town shelf ════
  // Detergent (mass-market kings)
  S('Tanman Detergent Powder', 'Tanman', 'Home Care', '1 kg', 55),
  S('XXX Detergent Bar', 'XXX', 'Home Care', '250 g', 18),
  S('555 Detergent Bar', '555', 'Home Care', '250 g', 20),
  S('Fena Detergent Powder', 'Fena', 'Home Care', '1 kg', 65),
  S('Nirma Detergent Bar', 'Nirma', 'Home Care', '250 g', 15),
  S('Doctor Detergent Powder', 'Doctor', 'Home Care', '1 kg', 50),
  S('Herbo Wash Powder', 'Patanjali', 'Home Care', '1 kg', 70),
  // Tea (regional favourites)
  S('Golde Tea', 'Golde', 'Beverages', '250 g', 80),
  S('Pataka Premium Tea', 'Pataka', 'Beverages', '250 g', 95),
  S('Mohani Tea', 'Mohani', 'Beverages', '250 g', 100),
  S('Society Tea', 'Society', 'Beverages', '250 g', 150),
  S('Girnar Tea', 'Girnar', 'Beverages', '250 g', 130),
  S('Marvel Tea', 'Marvel', 'Beverages', '250 g', 90),
  S('Jivraj 9 Tea', 'Jivraj', 'Beverages', '250 g', 110),
  S('Agni Tea', 'Tata', 'Beverages', '250 g', 80),
  S('Open Tea (loose)', 'Loose', 'Beverages', '250 g', 60),
  // Namkeen & snacks (regional giants)
  S('Balaji Aloo Sev', 'Balaji', 'Snacks', '₹10 pack', 10),
  S('Balaji Wafers Masala', 'Balaji', 'Snacks', '₹10 pack', 10),
  S('Yellow Diamond Rings', 'Prataap Snacks', 'Snacks', '₹5 pack', 5),
  S('Yellow Diamond Chulbule', 'Prataap Snacks', 'Snacks', '₹5 pack', 5),
  S('Bikaji Bhujia', 'Bikaji', 'Snacks', '200 g', 50),
  S('Crax Corn Rings', 'Crax', 'Snacks', '₹5 pack', 5),
  S('Fun Flips', 'Fun Flips', 'Snacks', '₹5 pack', 5),
  // Biscuits (tier-3 leaders)
  S('Priyagold Butter Bite', 'Priyagold', 'Snacks', '₹10 pack', 10),
  S('Priyagold CNC', 'Priyagold', 'Snacks', '₹5 pack', 5),
  S('Anmol Dream Lite', 'Anmol', 'Snacks', '₹10 pack', 10),
  S('Dukes Waffy', 'Dukes', 'Snacks', '₹10 pack', 10),
  S('Cremica Elaichi Biscuit', 'Cremica', 'Snacks', '₹10 pack', 10),
  S('Tiger Biscuit', 'Britannia', 'Snacks', '₹5 pack', 5),
  // Soap (mass tier-3 movers)
  S('Godrej No.1 Sandal Soap', 'Godrej', 'Personal Care', '100 g', 28),
  S('Nima Rose Soap', 'Nirma', 'Personal Care', '100 g', 22),
  S('Margo Neem Soap', 'Margo', 'Personal Care', '100 g', 35),
  S('Cinthol Original Soap', 'Godrej', 'Personal Care', '100 g', 38),
  S('Medimix Ayurvedic Soap', 'Medimix', 'Personal Care', '75 g', 32),
  S('OK Bath Soap', 'Nirma', 'Personal Care', '100 g', 18),
  // Hair oil & care (rural staples)
  S('Bajaj Almond Drops Hair Oil', 'Bajaj', 'Personal Care', '100 ml', 75),
  S('Dabur Amla Hair Oil', 'Dabur', 'Personal Care', '100 ml', 60),
  S('Keo Karpin Hair Oil', 'Keo Karpin', 'Personal Care', '100 ml', 70),
  S('Lal Dant Manjan', 'Dabur', 'Personal Care', '100 g', 48),
  S('Vicco Vajradanti', 'Vicco', 'Personal Care', '100 g', 75),
  S('Kali Mehndi', 'Godrej', 'Personal Care', '1 pc', 10),
  S('Godrej Expert Hair Colour', 'Godrej', 'Personal Care', '1 pc', 35),
  // Masala (regional powerhouses)
  S('Pushp Mirchi Powder', 'Pushp', 'Spices', '100 g', 45),
  S('Pushp Garam Masala', 'Pushp', 'Spices', '50 g', 40),
  S('Goldiee Haldi Powder', 'Goldiee', 'Spices', '100 g', 35),
  S('Goldiee Garam Masala', 'Goldiee', 'Spices', '50 g', 42),
  S('Badshah Pav Bhaji Masala', 'Badshah', 'Spices', '100 g', 72),
  S('Ramdev Masala', 'Ramdev', 'Spices', '100 g', 60),
  // Beverages & drink mixes (tier-3 hits)
  S('Rasna Orange Mix', 'Rasna', 'Beverages', '₹10 pack', 10),
  S('Campa Cola', 'Campa', 'Beverages', '500 ml', 20),
  S('Campa Orange', 'Campa', 'Beverages', '500 ml', 20),
  S('Sosyo', 'Sosyo', 'Beverages', '300 ml', 25),
  S('Jal Jeera Masala', 'Everest', 'Beverages', '50 g', 35),
  // Ice cream (regional chains)
  S('Vadilal Vanilla Cup', 'Vadilal', 'Ice Cream', '1 pc', 20),
  S('Havmor Choco Bar', 'Havmor', 'Ice Cream', '1 pc', 25),
  S('Cream Bell Cone', 'Cream Bell', 'Ice Cream', '1 pc', 30),
  // Pooja & agarbatti (regional leaders)
  S('Zed Black Agarbatti', 'Zed Black', 'Pooja', '1 pc', 20),
  S('Moksh Agarbatti', 'Moksh', 'Pooja', '1 pc', 25),
  S('Kapoor Tablets', 'Local', 'Pooja', '20 pcs', 30),
  // Mouth fresheners
  S('Pass Pass', 'DS Group', 'Snacks', '₹5 pack', 5),
  S('Mishri Sounf Mix', 'Local', 'Snacks', '100 g', 25),
  // Patanjali tier-3 basket
  S('Patanjali Atta Noodles', 'Patanjali', 'Grocery', '60 g', 15),
  S('Patanjali Honey', 'Patanjali', 'Grocery', '250 g', 105),
  S('Patanjali Aloe Vera Gel', 'Patanjali', 'Personal Care', '150 ml', 90),
  // Loose / unbranded village essentials
  S('Loose Mustard Oil', 'Loose', 'Oil', '1 L', 140),
  S('Loose Haldi Powder', 'Loose', 'Spices', '100 g', 25),
  S('Loose Mirchi Powder', 'Loose', 'Spices', '100 g', 30),
  S('Loose Dhaniya Powder', 'Loose', 'Spices', '100 g', 22),
  S('Loose Chana', 'Loose', 'Grocery', '500 g', 40),
  S('Loose Moongphali', 'Loose', 'Grocery', '500 g', 60),
  S('Loose Gud (Jaggery)', 'Loose', 'Grocery', '1 kg', 65),
  S('Loose Rice (daily)', 'Loose', 'Grocery', '1 kg', 45),
  S('Kerosene-free Camphor Diya', 'Local', 'Pooja', '1 pc', 15),

  // ════ STATE-WISE BRANDS — shown FIRST to shops in that state ════
  // Madhya Pradesh — Sanchi (full line), Top N Town, Anik, Pushp/Zed Black already
  S('Ghee', 'Sanchi', 'Dairy', '500 ml', 300, 'MP'), S('Paneer', 'Sanchi', 'Dairy', '200 g', 85, 'MP'),
  S('Chaas', 'Sanchi', 'Dairy', '500 ml', 15, 'MP'), S('Lassi', 'Sanchi', 'Dairy', '200 ml', 20, 'MP'),
  S('Butter', 'Sanchi', 'Dairy', '100 g', 55, 'MP'), S('Shrikhand', 'Sanchi', 'Dairy', '200 g', 55, 'MP'),
  S('Bread', 'Top N Town', 'Bakery', '400 g', 28, 'MP'), S('Milk Bread', 'Top N Town', 'Bakery', '400 g', 35, 'MP'),
  S('Kulfi Matka', 'Top N Town', 'Ice Cream', '1 pc', 30, 'MP'), S('Family Pack Vanilla', 'Top N Town', 'Ice Cream', '1 L', 130, 'MP'),
  S('Cassata', 'Top N Town', 'Ice Cream', '1 pc', 45, 'MP'),
  S('Ghee', 'Anik', 'Dairy', '500 ml', 310, 'MP'), S('Choco Vanilla Duet', 'Hocco', 'Ice Cream', '1 pc', 25, 'MP'),
  // Maharashtra — Gokul, Chitale, Mahananda, Wibs bread
  S('Toned Milk', 'Gokul', 'Dairy', '500 ml', 27, 'MH'), S('Ghee', 'Gokul', 'Dairy', '500 ml', 320, 'MH'),
  S('Full Cream Milk', 'Mahananda', 'Dairy', '500 ml', 30, 'MH'),
  S('Bakarwadi', 'Chitale', 'Snacks', '200 g', 70, 'MH'), S('Shrikhand', 'Chitale', 'Dairy', '500 g', 140, 'MH'),
  S('Bread', 'Wibs', 'Bakery', '400 g', 30, 'MH'),
  // Karnataka — Nandini full line
  S('Toned Milk', 'Nandini', 'Dairy', '500 ml', 24, 'KA'), S('Full Cream Milk', 'Nandini', 'Dairy', '500 ml', 27, 'KA'),
  S('Curd', 'Nandini', 'Dairy', '500 ml', 25, 'KA'), S('Ghee', 'Nandini', 'Dairy', '500 ml', 310, 'KA'),
  S('Butter', 'Nandini', 'Dairy', '100 g', 52, 'KA'), S('Peda', 'Nandini', 'Dairy', '250 g', 90, 'KA'),
  // Kerala — Milma
  S('Toned Milk', 'Milma', 'Dairy', '500 ml', 26, 'KL'), S('Curd', 'Milma', 'Dairy', '500 ml', 26, 'KL'),
  S('Ghee', 'Milma', 'Dairy', '500 ml', 320, 'KL'), S('Sambharam', 'Milma', 'Dairy', '200 ml', 12, 'KL'),
  // Tamil Nadu — Aavin, Arokya
  S('Toned Milk', 'Aavin', 'Dairy', '500 ml', 22, 'TN'), S('Curd', 'Aavin', 'Dairy', '500 ml', 25, 'TN'),
  S('Ghee', 'Aavin', 'Dairy', '500 ml', 330, 'TN'), S('Standardised Milk', 'Arokya', 'Dairy', '500 ml', 26, 'TN'),
  // Andhra / Telangana — Vijaya, Heritage
  S('Toned Milk', 'Vijaya', 'Dairy', '500 ml', 25, 'AP'), S('Curd', 'Vijaya', 'Dairy', '500 ml', 26, 'AP'),
  S('Toned Milk', 'Heritage', 'Dairy', '500 ml', 26, 'TS'), S('Curd Bucket', 'Heritage', 'Dairy', '1 kg', 60, 'TS'),
  // Gujarat — Sumul, plus Amul national
  S('Toned Milk', 'Sumul', 'Dairy', '500 ml', 26, 'GJ'), S('Chaas Masti', 'Sumul', 'Dairy', '500 ml', 15, 'GJ'),
  // Rajasthan — Saras
  S('Toned Milk', 'Saras', 'Dairy', '500 ml', 26, 'RJ'), S('Ghee', 'Saras', 'Dairy', '500 ml', 315, 'RJ'),
  S('Chaach', 'Saras', 'Dairy', '500 ml', 15, 'RJ'),
  // Punjab — Verka
  S('Toned Milk', 'Verka', 'Dairy', '500 ml', 27, 'PB'), S('Lassi', 'Verka', 'Dairy', '200 ml', 20, 'PB'),
  S('Ghee', 'Verka', 'Dairy', '500 ml', 330, 'PB'), S('Paneer', 'Verka', 'Dairy', '200 g', 90, 'PB'),
  // Haryana — Vita
  S('Toned Milk', 'Vita', 'Dairy', '500 ml', 26, 'HR'), S('Dahi', 'Vita', 'Dairy', '400 g', 32, 'HR'),
  // UP — Parag, Gyan; north bread Harvest Gold
  S('Toned Milk', 'Parag', 'Dairy', '500 ml', 26, 'UP'), S('Dahi', 'Parag', 'Dairy', '400 g', 32, 'UP'),
  S('Toned Milk', 'Gyan', 'Dairy', '500 ml', 26, 'UP'), S('Paneer', 'Gyan', 'Dairy', '200 g', 88, 'UP'),
  S('Bread', 'Harvest Gold', 'Bakery', '400 g', 30, 'DL'),
  // Bihar — Sudha
  S('Toned Milk', 'Sudha', 'Dairy', '500 ml', 25, 'BR'), S('Ghee', 'Sudha', 'Dairy', '500 ml', 310, 'BR'),
  S('Lassi', 'Sudha', 'Dairy', '200 ml', 18, 'BR'), S('Peda', 'Sudha', 'Dairy', '250 g', 85, 'BR'),
  // Odisha — Omfed
  S('Toned Milk', 'Omfed', 'Dairy', '500 ml', 24, 'OD'), S('Curd', 'Omfed', 'Dairy', '400 g', 30, 'OD'),
  // West Bengal — Metro Dairy, Mother Dairy Kolkata
  S('Toned Milk', 'Metro Dairy', 'Dairy', '500 ml', 26, 'WB'), S('Mishti Doi', 'Mother Dairy', 'Dairy', '200 g', 35, 'WB'),
  // Assam — Purabi
  S('Toned Milk', 'Purabi', 'Dairy', '500 ml', 27, 'AS'),
  // Chhattisgarh — Devbhog
  S('Toned Milk', 'Devbhog', 'Dairy', '500 ml', 25, 'CG'), S('Paneer', 'Devbhog', 'Dairy', '200 g', 85, 'CG'),

  // ── The Haldiram family of brands (each strong in its own region) ──
  // Haldiram's (Delhi) — north India
  S('Bhujia', "Haldiram's", 'Snacks', '200 g', 55, 'DL'),
  S('Aloo Bhujia', "Haldiram's", 'Snacks', '200 g', 52, 'DL'),
  S('Khatta Meetha', "Haldiram's", 'Snacks', '200 g', 55, 'DL'),
  S('Navrattan Mixture', "Haldiram's", 'Snacks', '200 g', 58, 'DL'),
  S('Moong Dal', "Haldiram's", 'Snacks', '₹10 pack', 10, 'DL'),
  S('Soan Papdi', "Haldiram's", 'Snacks', '250 g', 75, 'DL'),
  S('Rasgulla Tin', "Haldiram's", 'Snacks', '1 kg', 220, 'DL'),
  S('Gulab Jamun Tin', "Haldiram's", 'Snacks', '1 kg', 230, 'DL'),
  // Haldiram's Nagpur — Maharashtra / central India
  S('Bhujia Sev', "Haldiram's Nagpur", 'Snacks', '200 g', 55, 'MH'),
  S('Kara Boondi', "Haldiram's Nagpur", 'Snacks', '200 g', 50, 'MH'),
  S('Chana Jor Garam', "Haldiram's Nagpur", 'Snacks', '150 g', 45, 'MH'),
  S('Orange Burfee', "Haldiram's Nagpur", 'Snacks', '250 g', 120, 'MH'),
  // Prabhuji / Haldiram Bhujiawala — West Bengal & east
  S('Bhujia', 'Prabhuji', 'Snacks', '200 g', 50, 'WB'),
  S('Chanachur', 'Prabhuji', 'Snacks', '200 g', 48, 'WB'),
  S('Dalmoth', 'Prabhuji', 'Snacks', '200 g', 50, 'WB'),
  // Bikaji — Rajasthan home turf, national reach
  S('Bikaneri Bhujia', 'Bikaji', 'Snacks', '₹10 pack', 10, 'RJ'),
  S('Aloo Bhujia', 'Bikaji', 'Snacks', '200 g', 48, 'RJ'),
  S('Soan Papdi', 'Bikaji', 'Snacks', '250 g', 70, 'RJ'),
  S('Rasgulla Tin', 'Bikaji', 'Snacks', '1 kg', 210, 'RJ'),
  S('Funkeen Chips', 'Bikaji', 'Snacks', '₹10 pack', 10, 'RJ'),
];

@Injectable()
export class CatalogService implements OnModuleInit {
  constructor(
    @InjectModel(CatalogProduct.name) private catalogModel: Model<CatalogProduct>,
  ) {}

  /** Seed common Indian kirana items once, so search works from day one.
   *  Re-runs only when the seed list grows (checked via the last seed item),
   *  so it stays cheap on serverless cold starts. */
  async onModuleInit() {
    try {
      const last = SEED[SEED.length - 1];
      const marker = await this.catalogModel.findOne({
        name: last.name, brand: last.brand, size: last.size,
      }).lean();
      if (marker) return; // this seed version already applied
      await this.catalogModel.bulkWrite(
        SEED.map(s => ({
          updateOne: {
            filter: { name: s.name, brand: s.brand, size: s.size },
            update: { $setOnInsert: s },
            upsert: true,
          },
        })),
        { ordered: false },
      );
    } catch { /* seeding is best-effort */ }
  }

  private withId(doc: any) {
    if (!doc) return doc;
    return { ...doc, id: doc._id?.toString?.() ?? doc._id };
  }

  /**
   * Search the shared catalog. Returns flat matches sorted by popularity,
   * plus `groups` (same brand+name with all its sizes together) so the app
   * can render "Amul Taaza — 500 ml | 1 L" in one row.
   *
   * Pass the shop's state and brands from THAT region rank first —
   * an MP shop sees Sanchi & Top N Town before other states' dairies.
   */
  async search(q: string, state?: string) {
    const region = STATE_CODE[(state ?? '').trim()] ?? null;

    // Rank: my-region brands → national → other regions; popularity within each
    const regionRank = (r?: string) =>
      region && r === region ? 0 : (!r || r === 'ALL') ? 1 : 2;
    const sortByRegion = (arr: any[]) => arr.sort((a, b) => {
      const ra = regionRank(a.region), rb = regionRank(b.region);
      if (ra !== rb) return ra - rb;
      return (b.usageCount ?? 0) - (a.usageCount ?? 0);
    });

    const query = (q ?? '').trim();
    if (!query) {
      const popular = await this.catalogModel
        .find().sort({ usageCount: -1, name: 1 }).limit(60).lean();
      return this.grouped(sortByRegion(popular.map(p => this.withId(p))).slice(0, 30));
    }

    // Every word must match SOMEWHERE (name, brand, size, category, hindi) —
    // so "amul milk 500" finds "Amul · Taaza Toned Milk · 500 ml".
    const words = query.split(/\s+/).filter(Boolean).slice(0, 6);
    const and = words.map(w => {
      const rx = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      return { $or: [{ name: rx }, { brand: rx }, { nameHindi: rx }, { size: rx }, { category: rx }] };
    });
    const items = await this.catalogModel
      .find({ $and: and })
      .sort({ usageCount: -1, brand: 1, name: 1 })
      .limit(120)
      .lean();
    return this.grouped(sortByRegion(items.map(p => this.withId(p))).slice(0, 80));
  }

  private grouped(items: any[]) {
    const map = new Map<string, any>();
    for (const it of items) {
      const key = `${(it.brand || '').toLowerCase()}|${(it.name || '').toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, {
          brand: it.brand, name: it.name, nameHindi: it.nameHindi,
          category: it.category, imageUrl: it.imageUrl,
          variants: [],
        });
      }
      const g = map.get(key);
      if (!g.imageUrl && it.imageUrl) g.imageUrl = it.imageUrl;
      g.variants.push({
        id: it.id, size: it.size || it.unit || '', suggestedMrp: it.suggestedMrp ?? null,
        imageUrl: it.imageUrl ?? null, images: it.images ?? [],
        usageCount: it.usageCount ?? 0,
      });
    }
    return { items, groups: Array.from(map.values()) };
  }

  async findById(id: string) {
    const doc = await this.catalogModel.findById(id).lean();
    return doc ? this.withId(doc) : null;
  }

  /**
   * Called whenever an owner creates a brand-new product. Upserts it into
   * the shared catalog (so the next shop finds it) and back-fills images.
   */
  async upsertFromProduct(p: {
    name: string; nameHindi?: string; brand?: string; category?: string;
    size?: string; unit?: string; barcode?: string; imageUrl?: string;
    images?: string[]; mrp?: number; storeId?: string;
  }) {
    try {
      const name = p.name?.trim();
      if (!name) return null;
      const brand = (p.brand ?? '').trim();
      const size = (p.size ?? p.unit ?? '').trim();

      const existing = await this.catalogModel.findOne({
        name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        brand: new RegExp(`^${brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        size,
      });

      if (existing) {
        existing.usageCount += 1;
        if (!existing.imageUrl && p.imageUrl) existing.imageUrl = p.imageUrl;
        if (p.images?.length && !existing.images?.length) existing.images = p.images;
        if (!existing.barcode && p.barcode) existing.barcode = p.barcode;
        await existing.save();
        return this.withId(existing.toObject());
      }

      const created = await this.catalogModel.create({
        name, nameHindi: p.nameHindi, brand, size, unit: size,
        category: p.category || 'Grocery', barcode: p.barcode,
        imageUrl: p.imageUrl, images: p.images ?? [],
        suggestedMrp: p.mrp, usageCount: 1, createdByStoreId: p.storeId,
      });
      return this.withId(created.toObject());
    } catch {
      return null; // catalog upkeep must never block adding a product
    }
  }

  /** Record that one more shop stocks this catalog item. */
  async bumpUsage(id: string) {
    try { await this.catalogModel.findByIdAndUpdate(id, { $inc: { usageCount: 1 } }); }
    catch { /* best-effort */ }
  }

  /**
   * Admin bulk import (used by the catalog-importer tool). Upserts by
   * name+brand+size so re-running never duplicates. Max 500 per call.
   */
  async bulkImport(items: Array<Partial<CatalogProduct>>) {
    const clean = (items ?? [])
      .filter(i => i?.name?.trim())
      .slice(0, 500)
      .map(i => ({
        name: String(i.name).trim().slice(0, 120),
        nameHindi: i.nameHindi ? String(i.nameHindi).trim().slice(0, 120) : undefined,
        brand: (i.brand ? String(i.brand).trim() : '').slice(0, 60),
        category: (i.category ? String(i.category).trim() : 'Grocery').slice(0, 40),
        size: (i.size ? String(i.size).trim() : '').slice(0, 30),
        unit: (i.size ? String(i.size).trim() : '').slice(0, 30),
        barcode: i.barcode ? String(i.barcode).trim() : undefined,
        imageUrl: i.imageUrl && /^https?:\/\//.test(String(i.imageUrl)) ? String(i.imageUrl) : undefined,
        images: Array.isArray(i.images) ? i.images.filter(u => /^https?:\/\//.test(String(u))).slice(0, 5) : [],
        suggestedMrp: i.suggestedMrp != null && !isNaN(Number(i.suggestedMrp)) ? Number(i.suggestedMrp) : undefined,
      }));
    if (!clean.length) return { imported: 0, updated: 0, total: await this.catalogModel.estimatedDocumentCount() };

    const res = await this.catalogModel.bulkWrite(
      clean.map(c => ({
        updateOne: {
          filter: { name: c.name, brand: c.brand, size: c.size },
          update: {
            $setOnInsert: {
              name: c.name, brand: c.brand, size: c.size, unit: c.unit,
              category: c.category, usageCount: 0,
            },
            $set: {
              ...(c.imageUrl ? { imageUrl: c.imageUrl } : {}),
              ...(c.images?.length ? { images: c.images } : {}),
              ...(c.suggestedMrp != null ? { suggestedMrp: c.suggestedMrp } : {}),
              ...(c.barcode ? { barcode: c.barcode } : {}),
              ...(c.nameHindi ? { nameHindi: c.nameHindi } : {}),
            },
          },
          upsert: true,
        },
      })),
      { ordered: false },
    );
    return {
      imported: res.upsertedCount ?? 0,
      updated: res.modifiedCount ?? 0,
      total: await this.catalogModel.estimatedDocumentCount(),
    };
  }

  async stats() {
    const total = await this.catalogModel.estimatedDocumentCount();
    const withImages = await this.catalogModel.countDocuments({ imageUrl: { $exists: true, $ne: null } });
    return { total, withImages };
  }
}
