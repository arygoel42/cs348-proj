# Background
# A customer has provided us with access to a mock Shopify-style API that lists their product catalog. However, the API sometimes fails.
# As the first step, we want to validate that we can retrieve data successfully-we've implemented a first version of fetching the products from the provided API.

# Task 1 
# • Implement retries to more reliably fetch products
# • You don't need to do anything with the data yet
import requests
import time


API_URL = ""

def fetch_products_with_reties(max_retries=5, backoff_factor=1):

    attempt = 0

    while attempt < max_retries:
        try:

            response = requests.get(API_URL, timeout=5)
            if response.status_code == 200: 
                print("Sucsess")

                return response.json()

            else:
                print(f"{response.status_Code}")


        except requests.exceptions.RequestException as e:
            print(f"{e}")

        time.sleep(backoff_factor * (2 ** attempt))

        attempt += 1




    raise Exception("Failed after retries")
    


if __name__ == "__main__": 

    data = fetch_products_with_reties()

    print(data); 
    




































# Part 2: Fallback Chain Resolution
# Background
# Now that we've successfully retrieved the product data, the customer has asked us to prepare for showing product suggestions. Each product may optionally include a fallbackSku, which points to a similar item. Sometimes a fallback product points to another fallback - and so on - forming a list of potential alternatives.
# Task
# • For each product, add a new key called relatedItems.
# • It should include all products reachable by following the fallbackSku trail.
# • If a product has no fallback, relatedItems should be an empty array.

# * Part 3: Product Clustering
# Background
# Over time, the customer has started using fallbackSku not just as a one-way link, but as a general marker of relatedness. In practice, products may reference each other indirectly or in reverse - so we now treat the fallback relationship as bi-directional
# Our goal is to group products into clusters of related items: if any two products are connected by fallbackSku (in either direction), they're considered part of the same group.
# Task
# For each product, update its relatedItems array to include all other product IDs in the same connected group, excluding itself.
# Note
# • Treat each fallbackSku link as a two-way relationship.
# • Relationships are transitive - if A links to B, and B to C, then A, B, and C are all in the same cluster.



