from django.urls import path
from core.views import cart, contact, home, menu, reservation, tracking

urlpatterns = [
    path("", home, name="home"),
    path("menu/", menu, name="menu"),
    path("tracking/", tracking, name="tracking"),
    path("reservation/", reservation, name="reservation"),
    path("contact/", contact, name="contact"),
    path("cart/", cart, name="cart"),
]
