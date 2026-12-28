from django.shortcuts import render

from core.data import CATEGORIES, DEMO_ORDERS, DISHES, TRACKING_STEPS


def home(request):
    """Render the home page with featured dishes and category shortcuts."""
    featured_dishes = [dish for dish in DISHES if dish["featured"]]
    context = {
        "featured_dishes": featured_dishes,
        "categories": CATEGORIES,
    }
    return render(request, "core/home.html", context)


def menu(request):
    """Render the full menu with simple GET query filtering (search, category, veg)."""
    query = request.GET.get("q", "").strip()
    active_category = request.GET.get("category", "").strip().lower()
    veg_only = request.GET.get("veg") == "1"

    filtered_dishes = DISHES

    if active_category:
        filtered_dishes = [
            dish for dish in filtered_dishes if dish["category"] == active_category
        ]

    if veg_only:
        filtered_dishes = [dish for dish in filtered_dishes if dish["is_veg"]]

    if query:
        needle = query.lower()
        filtered_dishes = [
            dish
            for dish in filtered_dishes
            if needle in dish["name"].lower()
            or needle in dish["description"].lower()
            or needle in dish["category_label"].lower()
        ]

    context = {
        "dishes": filtered_dishes,
        "total_dishes": len(DISHES),
        "categories": CATEGORIES,
        "query": query,
        "active_category": active_category,
        "veg_only": veg_only,
    }
    return render(request, "core/menu.html", context)


def tracking(request):
    """Look up a sample order ID from the GET query string."""
    order_query = request.GET.get("order", "").strip().upper()
    order = DEMO_ORDERS.get(order_query) if order_query else None
    not_found = bool(order_query and order is None)

    context = {
        "order_query": order_query,
        "order": order,
        "not_found": not_found,
        "steps": TRACKING_STEPS,
        "demo_order_ids": list(DEMO_ORDERS.keys()),
    }
    return render(request, "core/tracking.html", context)


def reservation(request):
    """Handle a simple demo table-reservation POST form (no database yet)."""
    confirmation = None
    form_data = {}

    if request.method == "POST":
        form_data = {
            "name": request.POST.get("name", "").strip(),
            "phone": request.POST.get("phone", "").strip(),
            "date": request.POST.get("date", "").strip(),
            "time": request.POST.get("time", "").strip(),
            "guests": request.POST.get("guests", "2").strip(),
            "notes": request.POST.get("notes", "").strip(),
        }
        if form_data["name"] and form_data["date"] and form_data["time"]:
            confirmation = form_data

    context = {
        "confirmation": confirmation,
        "form_data": form_data,
        "guest_options": ["1", "2", "3", "4", "5", "6", "7", "8+"],
    }
    return render(request, "core/reservation.html", context)


def contact(request):
    """Handle a simple demo contact message POST form (no database yet)."""
    submitted = None

    if request.method == "POST":
        name = request.POST.get("name", "").strip()
        email = request.POST.get("email", "").strip()
        subject = request.POST.get("subject", "").strip()
        message = request.POST.get("message", "").strip()
        if name and email and message:
            submitted = {
                "name": name,
                "email": email,
                "subject": subject or "General Inquiry",
                "message": message,
            }

    return render(request, "core/contact.html", {"submitted": submitted})


def cart(request):
    """Render the cart page (items are stored in browser localStorage via cart.js)."""
    return render(request, "core/cart.html", {"dishes": DISHES})
