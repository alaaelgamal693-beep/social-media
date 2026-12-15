export interface IPagination<T = any>{
    data : T,
    meta : {
        documentsCount : number;
        currentPage : number;
        totalPages : number ;
        hasNextPage : boolean;
        hasPreviousPage : boolean

    }
}