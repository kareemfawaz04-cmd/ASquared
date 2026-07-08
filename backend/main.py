from pipeline import execute_pipeline


def main():

    file_path = input("Upload Document Here: ")
    target_language = input("Select Target Language:")

    translated_text = execute_pipeline(file_path, target_language)
    return translated_text

if __name__ == "__main__":
    print(main())

