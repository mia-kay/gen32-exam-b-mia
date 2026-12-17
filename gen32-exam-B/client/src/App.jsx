import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    return (
        <li className="rounded-lg p-4 shadow-md">
            <h3>{fabric.name}</h3>
            <p>{formatPrice(fabric.price)}</p>
            <span>{fabric.status}</span>

            {!fabric.inStock && (
                <span className="block text-red-600">Sold out</span>
            )}

            <div>
                <button
                    onClick={() => onAdd(fabric)}
                    disabled={!fabric.inStock}
                >
                    Add to basket
                </button>

                <button
                    aria-label={"Delete " + fabric.name}
                    onClick={() => onDelete(fabric)}
                >
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fabric, setFabric] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const data = await api.getFabric();
                setFabric(data);
            } catch (err) {
                setError("Could not load fabrics");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [api]);

    function addToBasket(item) {
        setBasket((previousBasket) => {
            const existing = previousBasket.find(
                (line) => line.fabric._id === item._id
            );

            if (existing) {
                return previousBasket.map((line) =>
                    line.fabric._id === item._id
                        ? { ...line, yards: line.yards + 1 }
                        : line
                );
            }

            return [...previousBasket, { fabric: item, yards: 1 }];
        });
    }

    async function addFabric(event) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) {
            return;
        }

        const created = await api.addFabric({
            name: trimmedName,
            price: Number(price),
        });

        setFabric((previous) => [created, ...previous]);
        setName("");
        setPrice("");
    }

    async function deleteFabric(item) {
        await api.removeFabric(item._id);

        setFabric((previous) =>
            previous.filter((fabricItem) => fabricItem._id !== item._id)
        );

        setBasket((previous) =>
            previous.filter((line) => line.fabric._id !== item._id)
        );
    }

    function clearBasket() {
        setBasket([]);
    }

    const visible = filterFabric(fabric, search);

    if (loading) {
        return <p>Loading...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    return (
        <div>
            <h1>Kumasi Fabric Market</h1>

            <form onSubmit={addFabric}>
                <label htmlFor="fabric-name">Fabric name</label>
                <input
                    id="fabric-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <label htmlFor="fabric-price">Price</label>
                <input
                    id="fabric-price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                />

                <button type="submit">Add fabric</button>
            </form>

            <div>
                <label htmlFor="search">Search fabrics</label>
                <input
                    id="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <ul
                id="fabric"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
                {visible.map((item) => (
                    <FabricCard
                        key={item._id}
                        fabric={item}
                        onAdd={addToBasket}
                        onDelete={deleteFabric}
                    />
                ))}
            </ul>

            {visible.length === 0 && search.trim() !== "" && (
                <p>No fabrics match your search.</p>
            )}

            <section id="basket">
                <h2>Your basket</h2>

                {basket.length === 0 ? (
                    <p>Your basket is empty.</p>
                ) : (
                    <ul>
                        {basket.map((line) => (
                            <li key={line.fabric._id}>
                                {line.fabric.name} x {line.yards} yd
                            </li>
                        ))}
                    </ul>
                )}

                <p>Total: {formatPrice(basketTotal(basket))}</p>

                <button onClick={clearBasket}>Clear basket</button>
            </section>
        </div>
    );
}