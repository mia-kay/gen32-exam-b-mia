// Format prices with the Ghana cedi sign and 2 decimal places
export function formatPrice(amount) {
    return `GH₵ ${Number(amount).toFixed(2)}`;
}

// Calculate the total price of all fabrics in the basket
export function basketTotal(basket) {
    return basket.reduce(
        (sum, line) => sum + line.fabric.price * line.yards,
        0
    );
}

// Filter fabrics by name, ignoring capitals and extra spaces
export function filterFabric(list, text) {
    const searchText = text.trim().toLowerCase();

    if (!searchText) {
        return list;
    }

    return list.filter((fabric) =>
        fabric.name.toLowerCase().includes(searchText)
    );
}