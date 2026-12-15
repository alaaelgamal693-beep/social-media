
import { type AnyKeys, type CreateOptions, type HydratedDocument, type Model, type MongooseBaseQueryOptions, type MongooseUpdateQueryOptions, type PopulateOptions, type ProjectionType, type QueryFilter, type QueryOptions, type Types, type UpdateQuery, type UpdateWithAggregationPipeline, type UpdateWriteOpResult } from "mongoose";
import type { Abortable, CountOptions, DeleteResult, UpdateOptions } from "mongodb";
import type { IPagination } from "../interface";


export abstract class BaseRepository<TRawDocType>{
    constructor(protected readonly model: Model<TRawDocType>) {}


    async create({data} : {data: AnyKeys<TRawDocType>}) : Promise<HydratedDocument<TRawDocType>>
    async create({data , options} : {data: AnyKeys<TRawDocType>[] , options?: CreateOptions}) : Promise<HydratedDocument<TRawDocType>[]>



    async create({data , options} : {
        data: AnyKeys<TRawDocType> | AnyKeys<TRawDocType>[],
        options?: CreateOptions
    }): Promise<HydratedDocument<TRawDocType> | HydratedDocument<TRawDocType>[]>
    {
        return await this.model.create(data as any, options)
    }


    async findOne({
        filter,
        projection,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null | undefined,
        options?: QueryOptions<TRawDocType> & {lean?: false} | null | undefined
        
    }):Promise<HydratedDocument<TRawDocType> | null >



    async findOne({
        filter,
        projection,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null | undefined,
        options: QueryOptions<TRawDocType> & {lean:true}
        
    }): Promise<TRawDocType & {_id : Types.ObjectId} | null>



    async findOne({
        filter,
        projection,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null | undefined,
        options?: QueryOptions<TRawDocType> & {lean?:boolean} | null | undefined
        
    }): Promise<HydratedDocument<TRawDocType> | TRawDocType & {_id : Types.ObjectId}  | null >
    {
        return await this.model.findOne(filter, projection , options)
    }



    async findById({
        id,
        projection,
        options
    }:{
        id: Types.ObjectId,
        projection?: ProjectionType<TRawDocType> | null | undefined,
        options?: QueryOptions<TRawDocType> & {lean?: false} | null | undefined
        
    }):Promise<HydratedDocument<TRawDocType> | null >



    async findById({
        id,
        projection,
        options
    }:{
        id: Types.ObjectId,
        projection?: ProjectionType<TRawDocType> | null | undefined,
        options: QueryOptions<TRawDocType> & {lean:true}
        
    }): Promise<TRawDocType | null>



    async findById({
        id,
        projection,
        options
    }:{
        id: Types.ObjectId,
        projection?: ProjectionType<TRawDocType> | null | undefined,
        options?: QueryOptions<TRawDocType> & {lean?:boolean} | null | undefined
        
    }): Promise<HydratedDocument<TRawDocType> | null >
    {
        return await this.model.findById(id, projection , options)
    }


    async find({
        filter,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        projection: ProjectionType<TRawDocType> | null | undefined,
        options: QueryOptions<TRawDocType>
    }): Promise<HydratedDocument<TRawDocType>[]>{
        const query = this.model.find(filter)

        if(options?.select){
            query.select(options.select)
        }

        if(options?.sort){
            query.sort(options.sort)
        }
    
        if(options?.skip){
            query.skip(options.skip)
        }
    
        if(options?.limit){
            query.limit(options.limit)
        }
    
        if(options?.lean){
            query.lean(options.lean)
        }

        if(options?.populate){
            query.populate(options.populate as PopulateOptions)
        }

        return await query.exec()
    }



    async countDocuments({
        filter,
        options
    }:{
        filter?: QueryFilter<TRawDocType>,
        options?: (CountOptions & MongooseBaseQueryOptions<TRawDocType> & Abortable) | null
    }):Promise<number>{
        return await this.model.countDocuments(filter)


    }


    async pagination({
        filter,
        projection,
        options,
        page,
        limit
    }:{
        filter : QueryFilter<TRawDocType>,
        projection ?: ProjectionType<TRawDocType> | null | undefined
        options?: QueryOptions<TRawDocType>
        page ?: number | undefined,
        limit ?: number | undefined
    }) : Promise<IPagination<HydratedDocument<TRawDocType>[]>>{
        page = Number(page) | 1
        limit = Number(limit) | 10
        let skip = (page -1) / limit
        let data = await this.find({
            filter,
            projection,
            options:{
                ...options,
                limit,
                skip
            }
        })
        let count = await this.countDocuments({filter})
        let totalPages = Math.ceil(count/limit)
        let meta = {
            documentsCount : count,
            currentPage : page,
            totalPages,
            hasNextPage : page < totalPages,
            hasPreviousPage : page > 1
        }

        return {
            data , meta
        }
    }



    async updateOne({
        filter,
        update,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
        options?: (UpdateOptions & MongooseUpdateQueryOptions<TRawDocType>) | null
        
    }): Promise<UpdateWriteOpResult>{
        return await this.model.updateOne(filter, update, options)
    }



    async updateMany({
        filter,
        update,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
        options?: (UpdateOptions & MongooseUpdateQueryOptions<TRawDocType>) | null
        
    }): Promise<UpdateWriteOpResult>{
        return await this.model.updateMany(filter, update, options)
    }



    async deleteOne({
        filter,
        
    }:{
        filter?: QueryFilter<TRawDocType>,
        
    }): Promise<DeleteResult>{
        return await this.model.deleteOne(filter)
    }



    async deleteMany({
        filter,
        
    }:{
        filter?: QueryFilter<TRawDocType>,
        
    }): Promise<DeleteResult>{
        return await this.model.deleteMany(filter)
    }

    

    async findOneAndUpdate({
        filter,
        update,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        update: UpdateQuery<TRawDocType>,
        options: QueryOptions<TRawDocType>

    }): Promise<HydratedDocument<TRawDocType> | null >
    {
        return await this.model.findOneAndUpdate(filter, update ,{
            returnDocument : "after",
            ...options
        })
    }



    async findOneAndDelete({
        filter,
        options
    }:{
        filter: QueryFilter<TRawDocType>,
        options: QueryOptions<TRawDocType>

    }): Promise<HydratedDocument<TRawDocType> | null >
    {
        return await this.model.findOneAndDelete(filter,options)
    }

}