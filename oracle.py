def find_min(numbers):
    """
    Find the minimum element in a list of numbers.
    
    Args:
        numbers (list): A list of numbers
        
    Returns:
        The minimum number in the list
        
    Raises:
        ValueError: If the list is empty
    """
    if not numbers:
        raise ValueError("List cannot be empty")
    
    min_value = numbers[0]
    for num in numbers[1:]:
        if num < min_value:
            min_value = num
    
    return min_value

if __name__ == "__main__":
    test_list = [3, 1, 4, 1, 5, 9, 2, 6]
    result = find_min(test_list)
    print(f"The minimum value in {test_list} is {result}")
    
    test_list2 = [-3, -1, -4, -1, -5, -9, -2, -6]
    result2 = find_min(test_list2)
    print(f"The minimum value in {test_list2} is {result2}")
    
    test_list3 = [42]
    result3 = find_min(test_list3)
    print(f"The minimum value in {test_list3} is {result3}")