CREATE DATABASE IF NOT EXISTS cookbook_db CHARACTER SET utf8mb4;
USE cookbook_db;

CREATE TABLE IF NOT EXISTS recipes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    ingredients TEXT NOT NULL,
    instructions TEXT NOT NULL,
    cooking_time INT NOT NULL,
    image_url TEXT,
    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Cooking times are in minutes. The app will use a fallback for missing images.
-- Skip sample names already present so a repeat import preserves existing rows.
INSERT INTO recipes (name, category, ingredients, instructions, cooking_time)
SELECT seed.name, seed.category, seed.ingredients, seed.instructions, seed.cooking_time
FROM (
    SELECT 'Mohinga' AS name, 'Myanmar Food' AS category,
           'Rice noodles, fish, lemongrass, onion, garlic, chickpea flour, fish sauce' AS ingredients,
           '1. Simmer fish with lemongrass and flake the cooked fish. 2. Saute onion and garlic, then add the fish and broth. 3. Thicken with chickpea flour and ladle over cooked rice noodles.' AS instructions,
           55 AS cooking_time
    UNION ALL
    SELECT 'Myanmar Tea Leaf Salad', 'Myanmar Food',
           'Fermented tea leaves, cabbage, tomato, roasted peanuts, fried beans, lime',
           '1. Slice the cabbage and tomato. 2. Toss with fermented tea leaves and lime juice. 3. Add the peanuts and crispy beans just before serving.', 15
    UNION ALL
    SELECT 'Pad Thai', 'Thai Food',
           'Rice noodles, shrimp, eggs, tofu, tamarind paste, fish sauce, sugar, bean sprouts, peanuts',
           '1. Soak the noodles and mix tamarind, fish sauce, and sugar. 2. Stir-fry the tofu, shrimp, and eggs. 3. Toss in the noodles and sauce, then add sprouts and peanuts.', 30
    UNION ALL
    SELECT 'Tom Yum Goong', 'Thai Food',
           'Shrimp, mushrooms, lemongrass, galangal, makrut lime leaves, lime, fish sauce, chili',
           '1. Simmer the herbs in stock. 2. Add the mushrooms and shrimp and cook through. 3. Turn off the heat and season with lime, fish sauce, and chili.', 30
    UNION ALL
    SELECT 'Fried Rice', 'Quick and Easy',
           'Cooked rice, egg, mixed vegetables, garlic, soy sauce, green onions',
           '1. Fry the garlic and vegetables. 2. Scramble the egg in the pan. 3. Add rice and soy sauce, toss until hot, and top with green onions.', 20
    UNION ALL
    SELECT 'Chicken Curry', 'Myanmar Food',
           'Chicken, onions, garlic, ginger, turmeric, paprika, oil, fish sauce',
           '1. Saute chopped onions, garlic, and ginger. 2. Add the spices and chicken and stir to coat. 3. Add water and simmer until the chicken is cooked and the sauce thickens.', 45
    UNION ALL
    SELECT 'Mango Sticky Rice', 'Thai Food',
           'Glutinous rice, ripe mango, coconut milk, sugar, salt',
           '1. Steam soaked glutinous rice until tender. 2. Warm coconut milk with sugar and salt, then fold some into the rice. 3. Serve with sliced mango and the remaining coconut sauce.', 40
    UNION ALL
    SELECT 'Spaghetti', 'International',
           'Spaghetti, crushed tomatoes, garlic, olive oil, basil, salt',
           '1. Boil spaghetti in salted water. 2. Saute garlic in olive oil, then simmer with crushed tomatoes and basil. 3. Toss the cooked pasta with the sauce.', 30
) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM recipes AS existing WHERE existing.name = seed.name
);

-- A fresh database should return eight sample recipes and zero favorites.
SELECT COUNT(*) AS recipe_count, COALESCE(SUM(is_favorite), 0) AS favorite_count
FROM recipes;

SELECT id, name, category, cooking_time FROM recipes ORDER BY id;
